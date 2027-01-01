# 146 — A potion's leaves: the one that bounds the brew first

**The Empress's farm has stood since 01-01 10:09 UTC and no Health Splash was brewed since 06:57: the bank holds 1,534
Nettle Leaf, 3,638 Algae and no Sunflower, the three workers gather nettle and algae, and nobody has gathered a
sunflower all day. The Sun's kit for tonight is 320 of 542 for the same leaf. The cause is in the order: a worker's
dated leaves (`fed`) and the farm's (`farm-kit`) are taken by key, so `src:algae` and `src:nettle_leaf` go before
`src:sunflower` until their whole shortfall closes — the farm's day, about 9,000 potions. This task takes a potion's
leaves by the brews they bound. A cap: two hours — A and B with their checks first, then C, then D. An engine change:
a restart (Alex's), never 19:00-22:30 UTC on a Sun day (01-01 is one).**

Read first: `docs/arch/planner/order.md` (a worker's rules 7 `fed` and 11a `farm-kit`: "by its key", "by key"),
`docs/arch/planner/needs.md` (the raid's kit, the farm's potions, an event's stock, a kill's belt),
`docs/arch/planner/farm.md` (`farmKept`, `withLine`), `docs/arch/planner/raid.md` (the kit), `docs/arch/planner/bids.md`
("for the potions' leaves"), `tasks/145-the-empress-read.report.md`, `tasks/140-another-workers-craft.report.md` (C).

## Why
- **The recipe.** `health_splash_potion`: alchemy 30, two potions from 2 Nettle Leaf, 1 Sunflower and 1 Algae. The
  farm drinks about 19 a win; 16 pages are left of secrets_in_the_sand's 24 (8 from ~100 wins): some 200 wins, 3,900
  potions — 1,950 sunflowers, 3,900 nettles, 1,950 algae.
- **The bank, 01-01 13:38 UTC** (the storage's copy): Nettle Leaf 1,534 (205 more in Second's and Fourth's bags), Algae
  3,638, **Sunflower 0**, Health Splash 320 — all of it the Sun's window's (the kit asks 542).
- **The day's journal.** Health Splash brewed 264 (02:41), 138 (05:32), 198 (06:57): 600, the last with the last
  sunflowers. Sunflowers in: a bid's 100 (00:00); gathered: none (12-31: 194 gathers at 13:21 for the Fairy's kit, when
  it was the kit's only short leaf, and 600 by bids). Since then Third gathered nettle at 07:47 and 11:36 and algae at
  09:00, 10:23 and 12:38, Second and Fourth nettle in steps of 1.5 h; each why: "Nettle Leaf: 7978 actions short for the
  farm's potions: Health Splash Potion ×8397 …", "Algae: 13170 actions short … ×9368". The digest to 13:05 marks them
  "moved nothing asked" (Second 4.7 h, Third 3.9, Fourth 4.5) and the fighters' tasks too (First 9.4 h, Fifth 8.0).
- **The farm.** 97 fights on 01-01 to 10:09 UTC (94 won, 7 pages, 112 coins), none since: what is held is the raid's.
- **The order, as read.** `decide.ts`: `offerC = all.filter(offerOnly).sort(byKey)[0]` (rule 7) and `fk0 =
  pool.filter((c) => c.farm).sort(byKey)[0]` (rule 11a). Keys sort `mat:…` < `src:algae` < `src:nettle_leaf` <
  `src:sunflower`: the brew first where the bank pays it, then each leaf to the end of its own shortfall. Algae is a
  by-product of Third's fishing (36 of 196 gathers at best): 13,170 actions are some 70 hours of Third's.
- **Whose date.** While the Sun's kit is short of Health Splash (497 of 542 at 05:32; 320 since 10:09) the potion's
  leaves carry `offer:kit:god_of_the_sun:health_splash_potion` in `via`, are `offerOnly`, and ride `fed` — labelled
  "the day's offerings", with the farm's units; the kit whole (07:47, 09:00), they ride `farm-kit`, by key as well. The
  kit's own shortfall is 222 potions: 111 sunflowers, and no nettle or algae (the bank pays them eight times over).
- **A brew of minutes behind it.** Fifth's why at 13:38: "the Fennec's kill waits for its belt: 74 more Greater
  Health Potion (6 of 80, a trip), brewed by Third (2 Fennec Ear for the magic_power)" — 3 points. The Red Dragon of
  12:06 drank 265 (343 → 78; 72 are the Sun's). The bank pays 92 more (Glowstem Leaf 962, Egg 46, Algae 3,638). Third
  has not brewed them: `stockC` is undefined while any `offerOnly` candidate stands, and `needs.md` opens a belt to the
  workers "once the raid's window and a day of the farm's potions are held whole" — days away.

## Where this starts
The top of `origin/rework` (S10-22's landing, plus the chat's notes) — name it.

## The change
- **A. The leaf that bounds the brew.** For a potion the decision's parents ask (the kit, a stock, a belt, the farm),
  its recipe's leaves are taken in the order of the brews the fleet's held units pay (held over the units a brew; the
  bank, the bags), the fewest first, and a leaf is gathered no further than where it pays as many brews as the next
  one and a step's batch more — the leaves rise together. The brew goes first whenever the held leaves pay a batch, as
  today. Among the farm's potions, the one whose stock pays the fewest wins first. Rules 7 and 11a both; the lanes
  stay (the algae is the fishing holder's); a leaf a bid stands for is gathered all the same (`bids.md`: the gather
  never waits for the market).
- **B. Whose date.** A leaf is dated work only for the units its dated parent — the kit's window, a spawn's stock —
  is itself short of on the bank, under that parent's label ("the raid's kit: …") and its units; what the farm's day
  asks beyond them rides `farm-kit`.
- **C. The belt's brew (30 minutes to confirm the cause, then repair).** A belt or a stock whose brew the bank's
  leaves pay whole is the brewer's step after the raid's window, not behind a day of the farm's potions: its brew is
  minutes. Say what held the Fennec's 74 Greater Health on the 01-01 13:38 World, and what the repair leaves of the
  rule "the raid's window first".
- **D. Say, change nothing** (the latest World, after A-C): each worker's next three steps; the sunflowers and nettles
  an hour a worker gathers (the journal: Third 16 s a nettle, Second and Fourth 35 s, Second 27 s a sunflower); the
  potions a day the three sustain beside Second's and Fourth's seats in the farm, the farm's hours a day they pay, the
  date of the 24th page and of the bag's coins; the finished Health Splash on sale (542 from 41 at 09:00, the ask 38
  at 13:38: "more than to make" while none is made): what one line would buy them, no change; First at the Red Dragon
  on Champagne in place of Greater Health — p, kills a spawn — against the Fennec's belt.

## Rules
- **No request to the game.** The logs, journals, `logs/world/` and a copy of `.ammo/storage.db` are read from the live
  folder, never written. `stage.json` is read, not edited. No whole-road run. `decide()` stays pure on the World.
- A hunt for a cause has a cap of 30 minutes: past it, say what was read and repair by the rule.

## Proof
1. A check, red on the start, on the 01-01 World with the 13:38 bank (nettle 1,534, algae 3,638, sunflower 0, Health
   Splash 320, the kit and the farm asking): Second's and Fourth's decision is `src:sunflower` — the kit's 111 dated,
   labelled the raid's kit — and nobody's is the algae; with 300 sunflowers banked Third's is the brew; with the three
   leaves level the next gather is the one that pays the fewest brews.
2. A scenario on the fake, red on the start: the farm waiting on its potions, two leaves banked and one at nil — the
   workers gather the nil one, the brewer brews as batches are paid, the farm's chunk starts once a win's potions are.
3. C's check, red on the start: the bank pays a belt's brew whole while the farm's day is open — the brewer brews it;
   the raid's window is kept.
4. `s9-decisions --compare` against the start: say every row that moves and why.
5. The gate; the reference follows: `docs/arch/planner/order.md`, `needs.md`, `farm.md`; `check-docs` green.

## The report
`tasks/146-the-leaf-that-bounds-the-brew.report.md`, its row in `docs/tasks.md`: A and B as built (the order's rule in
one sentence), C's cause and repair, D's tables, what was left, whether a restart is needed and the hours it may not be.
