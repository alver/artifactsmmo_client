# 093 — The lab's door: the hellhound's collars for the cloak, a bid with no price, a piece never silently out; the alchemist's table

**After 091 (092 and 092b are the board's, a second session). Medium: a listed piece's drop at an ordinary monster
gets its stock and its hunter (A), a kill one gate ahead (B), a bid for a code nobody trades (C), a listed piece
that falls out says why (D); read-only: the lab with a cloak in hand (E) and the far road on Dark Essence (F). Not
dated; the raid's windows (12-08, 12-10, 21:00 UTC) keep their party, take and pull.**

Read first: `docs/arch/planner/events.md` ("Who can ever be a member"; "An event's fight has its stock":
`eventStocks`, `brewedPlan`, `stocksOf`, `eventStockParents`, `eventWaits`), `docs/arch/planner/order.md` ("A
fighter at the cap": rule 2 and "First the level", rule 4b; "The guards": one hunter a drop),
`docs/arch/planner/money.md` ("The market beside a source": no source of ours; "What the fleet cannot make is
bought": a stage's `buy`; "Bosses as sources"; "Conditions as the game gives them": `has_item`),
`docs/arch/planner/bids.md`, `docs/arch/planner/stage.md` (`buy`, `bids`, the Stage card), `docs/arch/fight.md`
("Admitted", "Potions and food in a fight"), `docs/arch/gear.md` ("Potions in a fight set"),
`tasks/078-the-caps-hours.report.md` (D: the kit's order), `tasks/079-the-emperors-potions.report.md` (the lab's
door), `tasks/087-emperor-food-gates.report.md` (D), `tasks/091-hunter-set-planks.report.md` (the XP formula),
`logs/journal/2026-12-07.jsonl` (Fifth, 01:16: "market, no source of ours: Hellhound Collar — none on sale (for
Cultist Cloak)"), `logs/market/` (all of it), `logs/board/derived/summary.json`, `logs/board/counters/counters.md`.

## Why
- **The board's road past 40 runs through the lab.** The crafts 40 → 50 of the members read (092): weaponcrafting on
  the Mithril Pickaxe and Axe, jewelrycrafting on the Mithril Ring — 3 Dark Essence each, the cultist alchemist's
  drop (1 in 12). Of 57 accounts read, 15 wore a Cultist Cloak (10 of the first 11 by points), 18 have hours at
  the hellhound (271 h; 36 characters, level 41–50 on their first day there), 13 at the alchemist (207 h), 7 at
  Rosenblood. This fleet: none, with two fighters at 50.
- **The door** (`public/data/maps.json`): the Rosenblood House's transition at (0, 13) asks `has_item
  cultist_cloak`; the alchemists stand inside, at (0, 13) and (1, 13); Rosenblood's room opens on `clean_the_lab`.
- **The cloak's bill is held but for one line** (the storage's copy, 12-07 12:38 UTC): Maple Plank 8 of 8, Malefic
  Cloth 7 of 2, Red Cloth 48 of 3, Enchanted Fabric 2 of 2 — and Hellhound Collar 0 of 4 (the hellhound, 1 in 6:
  about 24 kills). Gearcrafting stands at 39, 26 runs from 40 ("the gate in hand").
- **Nobody of ours is the hellhound's hunter, and nothing says so.** A capped fighter's why of 12-07 01:16 carries
  "market, no source of ours: Hellhound Collar — none on sale (for Cultist Cloak); Hellhound Hair — none on sale";
  the Stage card's row reads "not asked by the road". By "the market beside a source" a refused no-source material
  takes its piece out: once gearcrafting stands at 40 the cloak is no need and no leaf waits.
- **The reports disagree on the fight**: 078 admits the hellhound with the Mithril Platelegs worn; 087 (D.5) says
  the platelegs open the orc and the emperor and "the bat, the dryad and the hellhound need the whole kit". No
  report tried the potions a brewer of ours makes: the stock is an event's rule only.
- **The exchange** (`logs/market/`, 11-21 → 12-07): no Hellhound Collar was ever on sale; another's bids at 17–19
  stood for hours unfilled (11-29, 12-03). A Cultist Cloak was on sale once (11-29, 100,000); another's bid of
  20,000 for three stood 21 h on 12-05. Mithril Platelegs: on sale since 11-26 at 2,000–5,000, six at 4,500 now.
  The collar has no trade of 7 days and no ask of 24 h: no reference, so today's `bidsOf` places nothing ("no other
  bid and no reference read yet").
- **Alex, 12-07**: two Mithril Platelegs are bought now (9,000 gold), so the collars can be hunted while the
  gearcrafting gate is still worked; a buy order for 4 Hellhound Collars at most 1,500 each. The emperor's floor
  stays 75% (its cloth is held); no cloak is bought.
- **`stage.json`, stage 5, since 12-07 13:01 UTC (the chat's)**: `buy` holds `"mithril_platelegs": { "count": 2,
  "max": 5000, "when": "amulet_of_the_grand_master" }` (both fighters wear the amulet: `when` holds from the
  start). By 13:50 the reserve stood ("Mithril Platelegs ×2", 10,000: "the stage's purchase, a Amulet of the Grand
  Master held"), no purchase was made and the Stage card's row read "not asked by the road".
- **The collar's bid line stood in `bids` from 13:01 to 13:55 UTC and was taken out**: `bidsOf` read "Hellhound
  Collar ×1722 wanted: no other bid and no trade in 7 days" — a training's runs past 40, not the cloak's 4. Alex's
  word covers 4 collars, 6,000 gold.

## Where this starts
The top of `origin/rework`: 091's commit (`75e5e51`) or later — name it. The working tree holds the planning
chat's files.

## Found first (in the report, with the lines)
- **The hellhound's table**, First and Fifth on the copy's World, each row a set with p, the seconds a win and the
  potion and food units a win: (1) what is held; (2) with the Mithril Platelegs (bought; held on the copy or
  added); (3) rows 1 and 2 with `brewedPlan`'s potions (a brewer of ours, the party's kept left out) and what a
  stock of 24 kills takes to brew; (4) with each piece the three gates open at 40 added one at a time (Mithril
  Sword, Bloodblade, Mithril Shield, Mithril Helm, Mithril Platebody, Mithril Boots) and the cloak itself. The
  cheapest row at or over the floor, and which of 078's and 087's lines was right and why they differ.
- **Why `buy.mithril_platelegs` buys nothing** (the reserve stands, no need opens): which rule of gear by need
  leaves the bought candidate out for First and Fifth, and the smallest change that lets a stage's `buy` with its
  `when` met be bought for the fighters at the cap (built here if it is a few lines, else named); whether a `buy`
  with `when` left out would parse.
- **The collar's leaf today**: where `billOf` and `decide` drop it on the copy and with gearcrafting set to 40,
  what `bidsOf` reads for `hellhound_collar` (the `MarketNeed`, the count, the price line).

## A. A listed piece's drop at an ordinary monster has its stock, and its hunter
- **The event's rule, for a monster that is always up**: a `src:` kill leaf of a listed piece (`gear:`) or of a
  listed objective (`ach:`) at a monster that is no boss and no event's, to which no capped fighter that is on is
  admitted with what the fleet holds, but one is with `brewedPlan` — gets that plan's stock (`stock:<potion>`, the
  parents and the brewer's dated work as an event's). A training's leaf asks none, as at an event.
- **Its size**: the kills the leaf still takes at its odds (4 collars at 1 in 6: 24) × the plan's units a win,
  `MARGIN` kept, at most a stack of each potion for the one hunter; the drop banked, no stock.
- **The leaf waits, it is not out**: while such a plan exists the material has a source of ours — the piece stays a
  need, the leaf's why names the stock it waits for ("… the hellhound's kill waits for <potion> 0 of N, brewed
  by Third"). The stock held (or the gear alone admitting it), the kill is the capped fighter's rule `kit`,
  one hunter a drop: the fighter whose plan pays the fewest potion and win seconds a kill. The stock is that
  monster's, kept from other fights as a spawn's is.
- **No plan of ours** (the floor not met with any brewed potion): no source of ours, as today — the market's (C),
  and D says it.
- A set that admits the monster on the gear alone asks no stock (the platelegs may be that set: the table says).
- `POTIONS` stays as it is for every other fight alone; the party's potions (the stage's `potions`, the raid's)
  are in no such plan.

## B. A kill one gate ahead
- **Today**: "first the level" — a listed piece whose craft level does not stand asks only its gate; a capped
  fighter with no kill leaf open goes to rule 4b's gathers or its task (First, 12-07: 74% of its hours gathering).
- **The rule**: a listed piece whose only craft level short is the gate in hand (`train.ts gateInHand`) offers its
  kill leaves (and A's stock) to a capped fighter below rules 2–4 and above rule 4b (`gate-gather`) and `task`:
  no kill of the gate, a training or an objective waits for it; only gathers and the task do. The why: "fighter,
  at the cap: a kill one gate ahead: … Hellhound Collar ×4 for the Cultist Cloak (gearcrafting 39 → 40 in hand)".
- Nothing else of the piece is asked ahead: no craft, coin, purchase or gather; an event's drop stays its event's.
- **Left out of the commit** if the 7-day roads (the proof's 4) put gearcrafting 40 more than 3 h later than on
  the start's commit; the report says so with both roads.

## C. A bid for a code nobody trades
- A code the stage's `bids` lists, short for a listed piece (`MarketNeed` with a listed `gear:` parent) that has
  **no source of ours** (A gives none), with no fair ask, no other account's bid and no reference: the bid is
  placed at its `max` ("a bid, Hellhound Collar ×4 at 1,500 (no trade of 7 days, no ask: the stage's most) — no
  source of ours"), for the piece's shortfall less the held, the in-flight and the bid's own units.
- Another's bid standing: one above it, at most `max`, as today. A reference read later: 089's price from then on,
  the order raised or lowered by `BID_RAISE_H`'s rule.
- With a source of ours (A's plan standing) the bid is judged as any purchase — rule 2 against the own chain, the
  floor on worth — and a standing one is taken back when it fails ("… taken back: the hellhound is hunted").
- **A count on the line**: a `bids` entry may hold `count` (`"hellhound_collar": { "max": 1500, "count": 4 }`) —
  the most units the fleet holds and bids for together, whatever asks them; a training's runs never raise it
  (today's ×1722). Left out: 089's count. A `count` that is no whole number from 1 is left out and named. The chat
  adds the line after the task.
- The purse, the reserves, the 6 h hold and the fill's claim are 089's, unchanged. A leaf with no listed `gear:`
  parent (a training's) gets no bid at the `max` with no price.

## D. A listed piece is never silently out
- `eventWaits`' way, for a piece: a listed piece asked by a wearer whose bill is out for a material with no source
  of ours, or waits on A's stock, has its line — on the Stage card's row ("waits for: Hellhound Collar 0 of 4 —
  the hellhound: First p%, Fifth p% on the gear held; admits: <the piece, the potion>; none on sale; our bid ×4
  at 1,500") in place of "not asked by the road", and once a UTC day a piece as a `defect`
  journal record, so the digest's Trouble has it.
- A piece nobody would wear (no wearer's set takes it) keeps "not asked by the road".

## E. The lab with a cloak in hand (read-only, the copy with one Cultist Cloak added to the bank)
- The door: the kill step's toll and `take` at the real map (the carried item, worn or in the bag — which, and
  why), the way back; scenario `transition-carried` named against it.
- The alchemist's table as the hellhound's: First and Fifth, the cloak worn and carried, with the platelegs, with
  the stage's bought pair of Mithril Rings, with A's potions; p, seconds a win, kills an hour, the stock.
- What asks the alchemist with the cloak held, in order: `clean_the_lab`'s kills, the Mithril Ring's Dark Essence
  (the listed piece), a tool's (Mithril Pickaxe, Mithril Axe; the Mithril Gloves' Cursed Flask) — each character's
  step and why from the zero-call service; whether one cloak serves both fighters in turn or a second is asked (4
  more collars, 2 fabric of the 41 coins held), and what then holds Rosenblood's party (074's 77–82%).
- Anything that stops the road there is named as a defect for the next task, not built here.

## F. The far road on Dark Essence (read-only)
With 091's XP formula and the craft set's wisdom: weaponcrafting 40 → 50 on the Mithril Pickaxe and the Mithril
Axe, jewelrycrafting 41 → 50 on the Mithril Ring — the runs a level, the Dark Essence, the alchemist's kills and a
capped fighter's hours for them (E's kills an hour), the mithril bars and the other drops against the bank —
beside 087 D's roads (the Mithril Sword 435–553 h a level, the Malefic Ring 1,700–2,200 h) and the board's median
runs (159 pickaxes, 95 axes, 156 rings). One table; the recipe each craft should train on past 40 is the chat's
to decide from it.

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further); the copy is deleted
  when the task ends.
- `stage.json` is the planning chat's: not edited; a proof uses a scratch copy.
- The raid is not changed: its party, sets, kit, take and pull read the same on the start's commit and on this
  task's. A's stock never takes a potion of the raid's kit or of a spawn's stock; the kitchen and 090's heal are
  not touched.
- The floor stays `config.risk.minWin` (75%): no fight is admitted under it, the emperor's block included.
- A's stock is brewed, not bought (`MarketNeed.cons`, as an event's).
- Nothing heavy runs between 20:30 and 22:15 UTC on a raid's day.

## The proof
1. Checks, red before the change (show it):
   - A, beside `check-emperor`: the copy's World with gearcrafting at 40 and the platelegs worn — the collar's leaf
     stands, with its stock or with none as the table says; the stock banked — one capped fighter's `kit` step at
     the hellhound, the other's not; 4 collars banked — no stock, no step; no brewed plan at the floor (the
     potions' recipes taken out) — no source of ours, as on the start's commit; a training's leaf at the same
     monster — no stock.
   - B: gearcrafting 39 with the gate in hand — the kill one gate ahead for a capped fighter with only gathers
     open, none while a gate's kill leaf is open, none of the piece's other leaves; weaponcrafting's pieces (the
     gate not in hand) — nothing ahead.
   - C, `check-bids` (the scratch `stage.json` with the collar's line and `count` 4): the book of 12-07 12:39 with
     A's plan taken out — a bid ×4 at 1,500; another's bid at 19 — ours ×4 at 20, never ×100; 2 held — ×2; A's plan
     standing — no bid, a standing one taken back; no `hellhound_collar` in `bids` — every
     step as on the start's commit; skins, horns and planks as on 091.
   - D: the Stage card's row and one `defect` a day for the cloak in each of A's cases.
2. A scenario on the fake: the stock brewed, the hunter's 24 kills with it worn, the collars banked, the cloak
   crafted at gearcrafting 40, the stock's leftover released.
3. The live plan lines from a zero-call scratch service on the copy, as it is and with gearcrafting set to 40:
   each character's step and why; the market's lines; the Stage card's rows for the cloak, the platelegs, the
   rings.
4. The forward model, 7 days from the copy, on the start's commit and on this task's (no market in it: C is not
   — say so): the points by day, the days gearcrafting and weaponcrafting stand at 40, the day the cloak is made,
   the first alchemist kill, `clean_the_lab`'s count at the end, the capped fighters' hours by rule.
5. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/planner/events.md`,
   `docs/arch/planner/order.md`, `docs/arch/planner/money.md`, `docs/arch/planner/bids.md`,
   `docs/arch/planner/stage.md`, `docs/arch/planner/needs.md`, `docs/arch/fight.md`, `docs/arch/outlook.md`,
   `docs/arch/checks.md`, `docs/arch/checks-cap.md`, `docs/arch/scenarios.md`; `check-docs` green.
6. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then `093: the hellhound's stock and hunter;
   a kill one gate ahead; a bid with no price; a listed piece never silently out` (this task with it).

## Report
`tasks/093-lab-door.report.md`, **at most 60 lines**: Summary (the hellhound's table and the row taken; what the
platelegs' `buy` did; A as built; B in or out, with the roads; C as built and the bid's line; D's lines; E: the
door, the alchemist's table, who asks it and what stops it; F's table; the live lines; the 7-day roads; the checks
red and green; the gate's line; **restart needed: yes — not inside a raid's window**) · Decisions for Alex (only
what is spent or what the game is played for: a second cloak, the rings bought, the craft recipes past 40 if they
cost gold) · How Alex verifies (after the restart and the chat's `bids` line: the Stage card's Cultist Cloak
row; a `stock:` step of Third's or a capped fighter's step at the hellhound; a `bid` record for Hellhound Collar
×4 or the line why none) · Files.
