# 079 — The emperor's potions: an event's fight has its stock; the hunter leaves a spawn it cannot attend

**Dated: First reaches 50 about Sat 12-05 02:00 UTC, Fifth about 13:00; the emperor's event is rare (half the
Portal's rate in `events.json`). Medium, with three small repairs and one bought pair of rings.**

Read first: `tasks/078-the-caps-hours.report.md` (D's two paragraphs, decisions 2–5), `docs/arch/planner/party.md`
(the raid's kit: `raidKit`, a kit's stock brewed ahead), `docs/arch/planner/events.md`, `docs/arch/planner/order.md`
(a fighter at the cap, the hunter), `docs/arch/planner/training.md` (the alchemy training's products).

## Why
- **The kit's order is known** (078 D): the platelegs (gearcrafting 40, 12-08 in the road) → the emperor's Malefic
  Cloth and the raid's Enchanted Fabric → the Cultist Cloak → the lab → the Dark Essence → the rings. Everything
  after the platelegs waits on the emperor: 2 cloth a cloak, 2 the Cultist Boots, one in 20 kills — about 80 kills —
  and its event is up an hour at half the Portal's rate.
- **A potion opens the emperor and the echoless bat today**: with the Air and Water Res potions the alchemy training
  happens to brew, the 50s pass the emperor at 90% and the bat at 87% and 79% with no piece of the kit. But the
  road's 50s made about 10 emperor kills and 14 bat kills in 14 days: the stacks bought no more.
- So the stock of those potions decides when the cloak is made, and nothing asks for it.
- 078's decision 2: at a spawn the hunter's rule keeps the workers out even while the capped fighters cannot come
  (the raid's window): the spawn goes unattended.
- 078's decisions 4 and 5: the forward model is 2.2 times slower (159 → 351 s for 14 days); the digest reads the
  cap's whys as "other".

## Where this starts
The top of `origin/rework`: 078's commit — name it. The working tree holds the planning chat's files
(`docs/state.md`, `docs/decisions.md`, `docs/season-plan.md`, this file). 078's scratch is in `D:\Temp\ammo-078`
(`mkworld.mts`, `road.mts`, `kit.mts`, `ev.mjs`): use it, with a fresh copy of the storage, named as 078 named its
own.

## A. An event's fight has its stock
- For an event's monster whose kills or drop a listed objective, a listed piece or a gating training asks, and that
  a capped fighter passes at the floor only with a utility potion (the solver's plan names it): the bank keeps that
  potion for a spawn's hour of the capped fighters admitted — the kills an hour of each, times the potions a fight
  the plan drinks. As the raid's kit is kept: brewed ahead by the alchemy holder, a need of rule `need` with the
  why "… for the emperor's spawn"; the training's own product counts; nothing is bought for gold.
- The stock is asked while the demand is open and no worn set passes without the potion; once the platelegs (or any
  piece) pass at the floor alone, the potion stays in the plan only if it raises the kills an hour by more than its
  brewing costs — say which way that falls for the emperor in the platelegs (83% bare).
- At the spawn the step's count is the stock's, not a stack's of chance; both 50s for the hour.
- Say what a potion takes (its recipe, the gathers behind it, Third's alchemy level), the hours a stock for one
  spawn costs and whose they are, and the same for the echoless bat's.
- The same reading for a boss or an elite outside an event is not built here.

## B. The hunter leaves a spawn it cannot attend
- A worker is kept out of an event's monster only while a capped fighter that is admitted is free to come: on, in
  no party's or raid's step and not held by one about to start. Otherwise the workers are its members as before 077.

## C. Two repairs
- `scripts/digest.mts LEADS` reads "fighter, at the cap: …" (its kit, objective, train-kill, gate-gather and task
  rules) under their own names; a check.
- The forward model computes the trainings' road at an event once a pass, not once a decision: the 14-day road back
  near 160 s with the same output (show both roads equal line for line). If that is not a small change, say what it
  would take and leave it.

## D. One pair of Mithril Rings may be bought (Alex, 12-02)
- 077 pinned that a piece the fleet's crafter makes within the stage's number is never bought. Alex allows one
  exception: a pair of Mithril Rings, about 40,000 gold, when the Cultist Cloak is near — with the cloak a ring
  opens the lab at 95.8% (078 D), and the lab's Dark Essence makes the other rings.
- A stage of `stage.json` may carry `"buy": { "<code>": { "count": 2, "max": 20000, "when": "<code held>" } }`:
  the listed piece is a bought candidate, up to `count` copies held or worn in the fleet, at an ask of at most
  `max` each, once a copy of `when` is banked or worn; the reference rule (three trades, 1.25 × the median) is not
  asked of it; the floor, the day's purse and the runes' gold are kept as for any purchase, and the piece's budget
  is `max`. The parser checks the codes; an unknown field stays ignored as today. The pair goes to one fighter.
- The planning chat writes the field (`mithril_ring`, 2, 20,000, `cultist_cloak`) after this task; the proof uses a
  scratch copy.

## Rules
- `stage.json` is the planning chat's: not edited; a proof may use a scratch copy.
- No request to the game. The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further).
- If A turns out larger than a day's work (the solver's plan cannot name the potion a pass needs), stop on A and
  report what it takes; B and C go in.

## The proof
1. Checks, red before the change (show it): the emperor's demand open, a 50 passing only with a potion, none banked
   — the alchemy holder's need for the stock, with its why; the stock banked — no need; a piece worn that passes
   alone — no stock asked; a spawn up with the stock banked — both 50s' steps for the hour; a spawn up while the
   50s are in the raid's step — the workers are members; a spawn up and a 50 free — no worker. D: with `buy` and no
   cloak held, the ring is not bought; with a cloak banked and an order at 20,000, two are bought and no third; at
   20,001, none; without `buy`, 077's check 8 as before.
2. The 50-World, `stage.json` as it stands, **the 14-day road against 078's**: points by day (078: 62 → 89); the
   emperor's and the bat's kills a spawn and in all, the Malefic Cloth and the Echoless Bat Wings banked by day;
   the potions brewed and drunk, Third's hours on them and on its lanes; the day of the cloak, of the lab's first
   kill, of the first Dark Essence and the first Mithril Ring; cult_destroyer, clean_the_lab and its_malefic's
   shards at the end. If the road does not reach the cloak, the six lines that say what holds it.
3. **The lab's door, a paragraph**: with the cloak made, the day each of these sets stands and its p at the
   alchemist — cloak + Bloodblade + platelegs (078: 76.0%); cloak + the bought pair of rings, with and without the
   potions (078: 95.8% with); the book's price and count of Mithril Rings today.
4. The gate: `npm run typecheck`, `npm run check` whole, a UI build into a temp directory if the page changes; the
   reference follows (`docs/arch/planner/events.md`, `order.md`, `party.md` or `needs.md`, `docs/arch/checks.md`,
   `docs/arch/runner.md` if the digest's page is there); `check-docs` green.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they differ
   from `HEAD`), then `079: the emperor's potions` (this task with it).

## Report
`tasks/079-the-emperors-potions.report.md`, **at most 60 lines**: Summary (A as built or where it stopped; B; C; D;
the road's table against 078's; the lab's door; the checks red and green; the gate's line; **restart needed: yes**)
· Decisions for Alex · How Alex verifies · Files.
