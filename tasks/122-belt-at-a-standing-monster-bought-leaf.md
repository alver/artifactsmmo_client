# 122 — The weapons' road opens: a belt at a standing monster, a piece's own leaves, a listed objective's leaf bought

**An engine change: a restart (Alex's), not inside 20:30–22:15 UTC of a Fairy's night (Tue, Thu, Sat, Sun). The service
runs unattended over the holidays right after: 120's rule holds — nothing here may leave a hero standing.**

Read first: `tasks/121-the-rest-of-the-season.report.md` with `docs/strategy/121/weapons.md` (E.1, E.2b, E.4),
`road.md` (phase 7, C) and `open.md` (G, heartbound's row); `tasks/112-party-at-an-event-spawn-belt-gate-priced.report.md`
(B: the spawn's belt); `docs/arch/planner/food.md`, `events.md`, `needs.md`, `order.md`, `money.md`, `bids.md`,
`stage.md`.

## Why
- **The weapons are the hinge of the rest of the season** (121 E): the Adamantite Sword with the Darkforged Shield,
  White Knight Pants and Greater Emerald Amulet holds the efreet at 95% with no potion (held: 89% at 0.81 h of potions a
  win, 405 h for the gate's 500) — the gate's 7 points; the Heart Amulet is heartbound's 3 and, with the Adamantite
  Boots, the kit that takes the potions out of the key's dragon, the beetle and Rosenblood. Their leaves are 3 + 4
  Dusk Beetle Shells and 3 + 3 Golden Dust: about 56 dusk beetles and 60 sandwardens, alone on the belt.
- **Nothing hunts them today.** 121's road `heart` (heartbound listed, `alone.sandwarden` named): "0 by 12-24: no
  sandwarden hunted" — `consumables.ts beltOf` (112) lays a belt up for an event's monster only, and a listed piece is
  not asked for the kills of its own leaves.
- **A listed objective's material is not bought.** potion_brewer stands listed with `bids.lava_fish` (500, 50) since
  12-21 13:50 UTC and 157 Lava Fish on sale at 500: nothing was bought. Its leaf is `cons` (`decide.ts`, `consK`),
  `market.ts marketOffers` rule 1 refuses it, `bidsOf` serves a training's codes only (121 G). Alex, 12-21: the gold is
  not saved, it is spent for points.
- **The hands are free**: in 121's base road Second, Fourth, Third and the 50s spend about 700 hero-hours of 13 days
  on fallbacks and tasks with nothing asked.

## Where this starts
The top of `origin/rework` — name it (the live run `ngv5` runs `844a841`). The working tree holds the planning chat's
files (this task, `stage.json`, `docs/state.md`, `docs/decisions.md`): commit them first as `Rework notes`.

## The change
- **A. The belt at a standing monster.** Where the current stage's `alone` names potions for a monster that stands on
  the map (no event) and a kill of it is asked — a listed objective's kill, or a leaf of B — the fight alone is admitted
  on the set that drinks them (it is, 103: the sea marauder) **and its potions are laid up**: the potions that set
  drinks for the step's kills are the brewer's need, as 112's spawn belt is for an event's monster — sized by the
  kills of the step in hand (a chunk, not the whole count), what the bank holds drunk first and what a listed raid's
  next window keeps left alone, their leaves the fleet's (the capped fighters' kit kills, the workers' gathers), the
  kill step waiting for its belt with a why that says so. The kill's price counts the potions' chain once: 094's open
  defect ("a kill step's hours carry the potions' chain") is in this path — say what it is, repair it here if it is.
- **B. A listed piece asked for its own leaves.** A piece on the stage's `pieces` that a listed objective's fight asks,
  or that is a listed crafting objective's product (heartbound: the Heart Amulet), whose missing leaf is the drop of a
  monster ours win alone at the floor with A's belt: the drop's kills are asked, one hunter a drop, a capped fighter
  first — the Dusk Beetle's shells (the Adamantite Sword, the Adamantite Boots), the Sandwarden's Golden Dust (the
  Heart Amulet, the Boots). A leaf the bank covers asks nothing; a piece whose craft level does not stand asks its
  level first, as today.
- **C. A listed objective's leaf bought.** A code the current stage's `bids` lists that a listed achievement's bill
  lacks is bought though the leaf is `cons` (rule 1 lifted for the listed code alone, as for the raid's kit): a sell
  order at `max` or under is taken by the buy step — the `max` is the price's check, no reference asked, as the
  stage's `buy` — up to `count` less what is held or in flight; none on sale at `max`: a bid, as `bids` places one.
  Inside the market's purse and the day's gold. With `bids.lava_fish` as it stands: the 50 fish bought, the splash
  half brewed, potion_brewer done.
- **D. The gate without a date — say, and change only what it needs.** The service runs unattended, so the chat wants
  to write the gate's lines **now**, with no `alone.efreet_sultan`: the efreet then passes only in the sword and the
  three (95%, no potion) and not in the gear held (0% with no potion, 111 B). On the copy, with the lines below:
  which pieces the gate's fight asks and in what order they are made; that nobody goes to an efreet's portal, and no
  belt is laid up for it, while the sword or one of the three is missing; that with them banked (seed the copy) the
  50s go at the floor with no potion; that the grimlet's kills (its `alone` stands) run meanwhile. If the planner
  needs another line or a small change to behave so, name it and make it; if listed so it would lay up the efreet's
  belt (112 C's 250 h of Third) or stand a hero, say what the chat writes instead.

The lines the chat writes after this task (played on the copy by the task, written by the chat):
```json
{"pieces": ["adamantite_sword", "darkforged_shield", "white_knight_pants", "greater_emerald_amulet", "heart_amulet",
            "adamantite_boots", "fire_shield", "hell_reaper"],
 "achievements": ["heartbound", "closing_the_gate", "welcome_to_hell"],
 "alone": {"dusk_beetle": ["enhanced_health_potion", "greater_health_potion", "health_boost_potion", "minor_health_potion"],
           "sandwarden": ["greater_health_potion", "enhanced_health_potion", "health_boost_potion"]}}
```
(beside stage 5's lists; `alone.sea_marauder` and `alone.grimlet` stay.)

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp\ammo-122` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the
  end. `stage.json` and the stored config are not edited: the lines above are played on the copy.
- No new stage field unless D needs one; a field added is read by `stage.ts parseStages` with its left-out lines and
  written into `docs/arch/planner/stage.md`.
- Where none of this applies every decision reads as on the start's commit: `s9-decisions.mts --compare` 215 of 215,
  the rows that differ named with their reason.
- Keep it small: A is 112's belt with a second caller, C is a third reader of `bids`. No change to the party's search
  (E6), the `use` path (E2), the NPC trades for the rune and the crystal (E5) or R3: they are the next tasks.

## The proof
1. Checks or scenarios, red on the start's commit, green after, on the fake: a listed crafting objective whose leaf
   is a standing monster's drop with `alone` named — the belt laid up, then the kills, then the craft (A, B); the same
   with the belt banked — the kills at once; with no `alone` — nothing asked, as before; a listed achievement's `cons`
   leaf on `bids` with a sell order at `max` — bought; above `max` — refused and a bid; off `bids` — rule 1 as before (C).
2. On the copy with the lines above, each hero's decision and why: who hunts the beetles and the sandwardens, with
   which belt, who brews; the three made from the bank; the sword once weaponcrafting stands at 50 (seed it); D's four
   answers.
3. A forward road of 14 days with the lines (and one without): the day the sword and the three stand, heartbound's
   day, the gate's kills, the hours of potions' chain it took and whose; the points by day beside the base.
4. With `bids.lava_fish` on the copy and the book's sell orders of the newest full read: the buy step's line.
5. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/planner/food.md`,
   `events.md`, `needs.md`, `order.md`, `money.md`, `bids.md`, `stage.md`; `check-docs` green.
6. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then `122: a belt at a standing monster, a
   piece's leaves, a listed leaf bought`.

## Report
`tasks/122-belt-at-a-standing-monster-bought-leaf.report.md`, **at most 35 lines**: Summary (A, B, C in a line each;
D's answer; the road's dates; **restart needed: yes — not inside 20:30–22:15 UTC of a Fairy's night**) · The stage's
lines the chat is to write (the lines above as they should stand, with what D changed) · Decisions for Alex (none is
expected) · How Alex verifies (after the restart: the Lava Fish bought and potion_brewer done; a hero at the dusk
beetles with its belt's why) · Files. Its row in `docs/tasks.md`.
