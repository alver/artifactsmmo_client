# 123 — The kit's last pieces and the points at risk: the rune and the artifacts, the Marauder's hands, the tasks, the magic tree, the Sandwarden's trips

**An engine change: a restart (Alex's), not inside 20:30–22:15 UTC of a Fairy's night (Tue, Thu, Sat, Sun). The service
runs unattended over the holidays, Alex looks in once a day: 120's rule holds — nothing here may leave a hero standing.**

Read first: `tasks/122-belt-at-a-standing-monster-bought-leaf.report.md`, `tasks/121-the-rest-of-the-season.report.md`
with `docs/strategy/121/weapons.md` (E.1–E.4), `road.md` (C: E5, R3) and `open.md` ((1): tasks_coins_fan, the two magic
ones); `tasks/116-what-hangs-what-gold-buys.report.md` (R3); `docs/arch/planner/needs.md`, `party.md`, `events.md`,
`tasks.md`, `bids.md`, `stage.md`, `core.md`.

## Why
- **The four that take the potions out** (121 E.2, E.3): with the Fire Shield, the Life Crystal, the Enchanted Rune and
  an Altar Totem Rosenblood is 100% with no potion (elementary_book's ~380 trio wins; held: 9.3 Health Splash a win),
  the key's dragon drinks a third, Flameche opens, the Sun goes 93 → 100%. The Life Crystal is 24 shards at the
  Archaeologist (banked), the Enchanted Rune 150 Enchanted Coins at the Beastmaster (121 held, 8–16 a Fairy's window),
  the 5 Altar Totems are a_favored_champion's reward (~12-29). `gear.ts` never asks a rune or an artifact and
  `party.runes` buys gold runes only: none of the three would be traded or worn.
- **The Marauder Hand is the kit's narrow leaf.** 4 banked (the Adamantite Sword took 3 on 12-22); the plan needs 12 —
  two Moonlight Staffs for the Empress 8, the Magic Shield 4. It is the Sea Marauder's drop, an event's monster
  (Attacking The Island); 122 D: a listed piece's event drop asks nobody to its spawn, and no bid stands (others bid 41,
  no ask in 7 days). The chat left the Darkforged Shield off the stage for it (5 hands and the one Diamond).
- **tasks_coins_fan (5 points) slips**: 627 of 1,000; it stood at 618 from 12-14 to 12-20 while the 50s hunted for
  weaponcrafting; 122's road with phase 7's lines leaves it at 946 on 01-04 where the base road ends it — and phases 8
  and 9 load the 50s more. Meanwhile Second, Fourth and Third spend ~700 hero-hours of 13 days on fallbacks (121 B).
- **magic_harvester (3 points) is at the edge** (est. 02-05 … 02-10): 349 sap left at ~17 a spawn, 0.43 spawns a day,
  Second alone at the tree (woodcutting 35; Fourth holds 29); R3 lost one spawn in six (the farm pulled Second away).

## The night of 12-22 (live `oj4d`, 12-21 18:45 → 12-22 08:00 UTC)
- Weaponcrafting 50 at 03:40; **one Adamantite Sword** at 03:42 (Fifth wears it; no Adventurer Skull is left for a
  second), White Knight Pants, Greater Emerald Amulet, Fire Shields made. The efreet's portal of 00:23 came before the
  sword: nobody went. Attacking The Island at 04:23: "nobody needs it", with the hands short (C).
- **The Sandwarden is hunted one kill a trip**: five steps "1 kills now (2.7 h)", 4.7 min each as played, a round trip
  of 2,000 gold, 4 won, 1 lost, no dust yet. 12 dust are asked (two amulets, two pairs of boots): ~120 trips, up to 240,000 gold. 122's
  road counted six a trip. The beetle went 1 a step on Greater Health, 5–12 on the cheap belt: the step's units
  still follow the potions' chain, not the fight's time.
- **A loss behind the paid way blocked the target for 6 h**: 06:29:51 First lost to the Sandwarden (forecast 83%), woke
  at (0, 0) overworld; the item was skipped "no sandwarden reachable — only on another layer", the step ended with 0
  units and `next()` (`src/state/planner.ts`) blocked `src:golden_dust@First` until 12:31 as "ended empty", a strike with
  it — the third in a row blocks it for everyone (heartbound, 3 points).
- Fallbacks 00:00–07:05: Second 4.5 h of maple wood (30,029 banked), Fourth 2.8 h of mithril ore (D).

## Where this starts
The top of `origin/rework` — name it (the live run `oj4d` runs `b3bb47f`). The working tree holds the planning chat's
files (this task, `stage.json`, `docs/state.md`, `docs/decisions.md`): commit them first as `Rework notes`.

## The change
- **A. A rune and an artifact are pieces.** A rune or an artifact the stage's `pieces` names is a candidate of a
  fighter's set like any listed piece: solved in its slot (the rune's, the three artifacts'), asked where a listed
  objective's fight or a party's plan is better for it by the rule the pieces follow, got by its own way — an NPC's
  trade for banked items (the Life Crystal's shards, the Enchanted Rune's coins: the trade is the step, the coins of a
  listed raid's entry are not touched) or already banked (the Altar Totems) — and worn from the bank as gear is. A party
  member's slots too. Two of one artifact are not worn together if the game refuses it — read it in the game's
  documents and say.
- **B. R3.** The farm (and a party's step) takes no hero who is the only member of a listed objective's event while
  its spawn is up or due inside the step: Second stays at the Magic Apparition (116's R3, 12-14).
- **C. A listed piece's event drop.** A listed piece's missing leaf that is an event monster's drop, won alone with
  the stage's `alone` belt: the event's spawn is attended for it as a listed objective's is (112's spawn belt, 110's
  "a spawn used whole"), and a code `bids` lists is bid for as a training's is (`bidsOf`). With
  `"bids": {"marauder_hand": {...}}` on the copy: the bid's line, and who goes to the island's next spawn.
- **D. A task before a fallback.** While tasks_coins_fan is open, a hero whose choice would be its fallback (a
  worker's lane gather that nothing asks, a capped fighter's filler) takes a task it can finish instead: say first
  what tasks each of the five can take and finish today (the monsters' and the items' masters, the level and skill
  each asks, the exchange and cancel rules the planner already follows), the tasks a day it adds and the day the
  counter ends; then make it so if it is the fallback rule's own step. No task that costs gold or tasks coins to
  cancel is taken for it; the kitchen's and the belts' needs stay ahead of it.
- **E. A second hand at the magic tree — say, and do only what is small.** Fourth's woodcutting 29 → 35 in its free
  hours: the hours, and what makes Fourth a member of the Magic Apparition beside Second after it (the lane's rule: one
  owner a gathering skill). If a stage line or a small rule does it, do it and name the line for the chat; give
  magic_harvester's day with two gatherers and R3.
- **G. The Sandwarden's trips.** (1) A kill step behind a paid way takes as many kills as the banked belt, the bag and
  the 90 minutes of play allow, by the fight's own seconds; the potions' chain stays in the score, not in the units. Say
  the kills, the potions and the fares a trip before and after. (2) A step whose only fights were lost is a loss, not an
  empty end: no 6 h block and no strike from the skip that follows the death; the fight's own brake judges it as it
  does elsewhere. An end that is empty with no fight keeps its block.
- **F. Say, change nothing:** (1) the efreet alone with no potion in what is banked today (one sword, the Pants, the
  Greater Emerald Amulet): who goes to the next portal, p and seconds a win, the set the planner picks; then with the
  Heart Amulet and the boots; (2) how the Lava Fish was bought live after 122 (the `market` record) and
  potion_brewer's day; (3) whether `moonlight_staff` listed now
  would send the fleet for its hands (C) without taking the boots' shells; (4) from the journal since the restart of 12-21 18:45 UTC: the dusk beetle's and the
  sandwarden's belts and kills as played against 122's road (kills a trip, potions a kill, fares).

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp\ammo-123` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the
  end. `stage.json` and the stored config are not edited: a line the chat is to write is named in the report.
- Where none of this applies every decision reads as on the start's commit: `s9-decisions.mts --compare` 215 of 215,
  the rows that differ named with their reason.
- Not here: the party's slot search (E6), the potion `use` path (E2), the key as the way in (E4).

## The proof
1. Checks or scenarios, red on the start's commit, green after, on the fake: a listed rune and a listed artifact
   traded at their NPC and worn by the fighter whose listed fight they better, the raid's coins kept (A); a banked
   artifact worn with no trade (A); the farm leaving an event's only member at its spawn (B); a listed piece's event
   drop — the spawn attended with its belt, the bid placed (C); a worker at its fallback taking a task while the
   counter is open, none when it is done or when a need asks the lane (D); several Sandwardens a trip on a banked belt, and
   a lost fight behind a fare leaving the target unblocked, an empty end with no fight still blocked (G).
2. On the copy, with `pieces` + `life_crystal`, `enchanted_rune`, `altar_totem` (and three totems seeded): each
   fighter's set at Rosenblood's trio and its potions a win; the five decisions and their whys.
3. A forward road of 14 days with and without D (and E if made): tasks_coins_fan's day, magic_harvester's count,
   elementary_book's pages, the points by day.
4. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/planner/needs.md`,
   `party.md`, `events.md`, `tasks.md`, `bids.md`, `stage.md`, `core.md`; `check-docs` green.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then `123: the rune and the artifacts, the
   hands, a task before a fallback, the Sandwarden's trips`.

## Report
`tasks/123-runes-artifacts-hands-tasks-magic.report.md`, **at most 35 lines**: Summary (A–E and G in a line or two each, F's
answers; **restart needed: yes — not inside 20:30–22:15 UTC of a Fairy's night**) · The stage's lines the chat is
to write (`pieces`, `bids.marauder_hand` with the price the book suggests, E's line if any) · Decisions for Alex (none
is expected: the gold and the order are the chat's since 12-21) · How Alex verifies · Files. Its row in `docs/tasks.md`.
