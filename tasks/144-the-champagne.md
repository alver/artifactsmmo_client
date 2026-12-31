# 144 — The Champagne: bought for Star Dust at the Nomadic Merchant, drunk only where a stage line names it

**The five New Year's Stars are made and the Star Dust piles up (966 banked on 12-31, about 160 a day from drops;
nothing spends it). Until the event ends on 01-17 the Nomadic Merchant sells a Champagne for 1 Star Dust: a utility
potion, +25% damage in the four elements for one fight. Alex said yes on 12-30: the dust may go on Champagne. 142's E.4
measured it — the sandwarden for Fifth 1,209 → 540 s a win, the Red Dragon for Fifth 50.7 → 62 kills a spawn, the
Empress's trio 94.0% → 97.5% — and found that nothing buys one and that a banked one would be drunk in every fight
alone, as no stage line keeps it. This task buys it and holds it to the fights the stage names. A cap: three hours — A
and B with their checks first, then C. An engine change: a restart (Alex's), never 20:30–22:30 UTC, nor in the two
hours before a Sun window (01-01 21:00 UTC).**

Read first: `tasks/142-the-three-artifact-slots.report.md` (E.4), `tasks/143-a-partys-three-slots.report.md` (E.1,
E.2), `tasks/124-the-shattered-star.report.md` (the dust, the Archaeologist's trade, F.2),
`tasks/133-the-empress-farm.report.md`, `docs/arch/planner/stage.md` (`potions`, `alone`, `merchant`, `party.farm`),
`docs/arch/planner/food.md`, `docs/arch/planner/money.md` (the merchants' order, "a merchant the journal has not seen
come twice"), `docs/arch/sync.md` (the merchants' standing order), `public/data/npc_items.json` (`champagne`: the
Nomadic Merchant, currency `star_dust`, 1).

## Why
- **What it buys us** (142's E.4, three slots, the 12-30 World): the sandwarden, Fifth alone — 95%, 1,209 s a win with
  1.06 Health Boost → 100%, 540 s with one Champagne (169 kills are left of a_peaceful_island's 250); the Red Dragon,
  Fifth — 0.930, 66 s, 50.7 kills a spawn → 1.000, 54 s, 62 (85 red scales are left, 1 in 10); the Empress's trio —
  94.0%, 198 s, 17.7 Greater Health + 8.0 Enhanced Health Splash a fight → 97.5%, 175 s, 12.0 Enhanced Health Splash,
  two Champagne a fight. The raids take none (the splash and the res potion keep both slots), and listing it lowered
  the Sun's p (the party's search is not monotone).
- **What the dust is**: `star_dust` 966 banked at 12-31 00:00 UTC (805 a day before); the stage's `bids.star_dust`
  (50 gold, count 600) is closed; the fifth star is made, so the Archaeologist's trade is over (124's B). After 01-17
  the merchant's Champagne is gone; a bottle bought before it keeps.
- **What is missing**: the merchants' order buys for gold only; a Champagne is not on `potions`, so a banked one is in
  every pool of a fight alone (a task's sheep too).

## Where this starts
The top of `origin/rework` (143's landing and S10-20's, `cf2c51b`, plus the chat's notes) — name it.

## The change
- **A. The purchase.** A stage line (the chat's; shape it as `merchant`'s lines are shaped and say it in `stage.md`)
  names a code an event's merchant sells for another currency, the count to hold and the currency kept back:
  `champagne`, bottles held at most, Star Dust kept (0 today). At the merchant's visit the standing order buys up to
  the count with the banked currency above the keep — batches as a bag holds, the fleet's nearest free hero, as its
  gold purchases go. No gold is spent; the day's gold and the purse do not read it. The line's why names the seller,
  when it last came and its mean gap, as a `merchant` line's does. The validator refuses a code no merchant sells for
  that currency.
- **B. Drunk only where named.** A Champagne is drunk in a fight alone only against a monster whose `alone` line names
  it, and in a farm only where `party.farm` names it for its boss; never in a raid, a task's fight, an event's boss
  or any fight no line names — whatever the bank holds. Where named, it is one more potion of that fight's solve (a
  utility slot), taken by the step as any potion of its belt, and a step short of it fights without it (no wait).
- **C. Say, change nothing** (the 12-31 World, three slots, the five totems held):
  1. with and without a Champagne — the Empress's trio through the farm's own path with the lines `docs/state.md`
     gives for it (`party.farm` Health Splash, Health Boost, Fire Res, Air Res; a third Healing Aura Rune): p, seconds
     and each potion a win, the kit for the 24 pages; the sandwarden, the desert scorpion and the sand snake for First
     and Fifth; the Red Dragon and the baby red dragon for First and Fifth;
  2. the bottles each of those rows drinks to its end, in the order of seconds saved a bottle;
  3. the dust: a day's income from the journal (drops by hero), the exchange's asks and trades of the last week, and
     what 1,000 more would cost in gold if `bids.star_dust` were opened again;
  4. the Nomadic Merchant: its visits on record, the mean gap, the next one expected.

## Rules
- **No request to the game.** The logs, journals and `logs/world/` are read from the live folder, never written.
  `stage.json` is read, not edited (the report gives the lines for the chat to enter). No whole-road run.
- The dust kept for the stars (124) is no longer kept by code: the stage's keep is the only one.
- A hunt for a cause has a cap of 30 minutes.

## Proof
1. Checks, red on the start:
   - the merchant up, 966 dust banked, the line at 600 bottles: the order buys 600 for 600 dust and no gold; with a
     keep of 500 it buys 466; with the merchant down nothing is bought and nobody waits;
   - 100 bottles banked and no line naming them: no fight alone, no task's fight, no raid and no farm takes one;
   - `alone.sandwarden` naming it: Fifth's sandwarden step takes its bottles and its verdict is E.4's; the Sun's and
     the Fairy's plans are byte-identical with the bottles banked and without;
   - a named fight with no bottle banked is planned and fought without it.
2. A scenario on the fake: the merchant comes, a hero buys the bottles in one trip, banks them, and the next
   sandwarden step drinks one a fight; the dust falls by the bottles bought.
3. `s9-decisions --compare` against the start: no row moves (no Champagne is banked in those Worlds); say so.
4. The gate; the reference follows: `docs/arch/planner/stage.md`, `docs/arch/planner/food.md`,
   `docs/arch/planner/money.md`, `docs/arch/sync.md`; `check-docs` green.

## The report
`tasks/144-the-champagne.report.md`, its row in `docs/tasks.md`: A and B as built, the stage lines to enter (the
purchase; `alone` and `party.farm` with the Champagne, by C's order), C's tables, what was left, whether a restart is
needed.
