# 147 — The farm's plan and its block

**The Empress's farm has stood since 01-01 23:03 UTC and stands to 01-02 23:03: the farm took a plan at 77% where the
same three had played at 91-97% that morning, the runner's gate read 75%, and the refusal blocked all three members for
24 hours. With the farm gone nobody asked its potions: the five fished and ran tasks all night ("nothing else is open").
This task makes the farm take its best plan, clear of the gate, makes a party's gate block the plan's and not the
members' day, and keeps the farm's needs asked through a refusal. A cap: three hours — A and B with their checks first,
then C, then D. An engine change: a restart (Alex's), never 19:00-22:30 UTC on a Sun day (the next is 01-04; the Fairy
is not listed, so 01-02 and 01-03 are free at any hour).**

Read first: `docs/arch/planner/farm.md` (the farm's party: "the first that passes", "the plan held … else the sets the
farm's search kept"; the farm's search), `docs/arch/planner/party.md` (the runner: "the gate below the floor ends the
party for all … the boss blocked for each member as a fight alone's"; the potions kept), `docs/arch/fight.md` (the
brake, the gate's block, `dropShortStacks`), `docs/arch/planner/core.md` (blocks), `docs/arch/planner/needs.md` (the
farm's potions), `tasks/146-the-leaf-that-bounds-the-brew.report.md`, `tasks/145-the-empress-read.report.md` (what was
left), `tasks/143-a-partys-three-slots.report.md` (what was left).

## Why
- **The morning, 01-01** (the journal's `step` records of `party:sandwhisper_empress`, their `wear`): First, Second,
  Fourth at 97% (02:33), 93% (03:44), 91% (09:31); Fifth, Second, Fourth at 100% (00:06) and 94% (05:01). In each the
  fighter is the tank (a Mithril Shield, the Heart Amulet, 1 Air Res and 1 Health Boost a win) and the two thirds wear
  the Healing Aura Runes: 02:33 First the tank in the Cultist Cloak with a Healing Rune, Second the Hell Reaper, Fourth
  the Darkforged Plate and the Malefic Crystal. 17-18 Health Splash a win.
- **22:56 UTC, the same three at 77%**: "Sandwhisper Empress with Second and Fourth (First leads; wins 77% of fights, 84
  turns, 231 s a win), 8 now". Its `wear`: First the Hell Reaper, a Healing Aura Rune, the Darkforged Plate, the Topaz
  Book; **Second the tank's set** (Moonlight Staff, Mithril Shield, Cultist Cloak, Heart Amulet, Healing Rune); Fourth a
  Moonlight Staff and a Healing Aura Rune. The roles were dealt the other way round.
- **The order that took it.** `party.ts farmPlan`: `const plan = held?.admitted ? held : keptFarm(…)` — the plan "held"
  is taken whenever the floor admits it, and the search's kept sets only when it does not. 77% passes a floor of 75%.
- **23:03:57, the gate.** Three `block` records: `kill:sandwhisper_empress` for First, Second and Fourth, "forecast 75%
  at the gate, below the floor 75%", each with its set, until 01-02 23:03:57.
- **The gate reads under the plan.** The party First, Fifth, Fourth of 22:30-22:45 (`party` records): the plan's `p`
  0.838, the `gate` 0.795, 0.83, 0.815, 0.815, 0.783, 0.835, 0.838 — up to 5.5 points under. A plan within that of the
  floor is refused sooner or later.
- **The block holds the members, by the clock alone.** `party.ts` reads it four times as
  `(world.blocked["kill:<boss>@<name>"]?.until ?? 0) > world.now` (`may` in `farmSearch` and in `partyChoice`, `free` in
  the raid's two); a lone fight's block is read with its level and its set (`reach.ts braked`: `b.set === fightSig(…)`),
  and the log says so of this one too: "blocked … 24 h or until its set or level changes". At the boot of 01-02 10:45
  UTC (`be6g`, `d1af280`) the three stand: `dropShortStacks` wants "at the gate vs <monster>,", and a party's why has no
  "vs".
- **The night after.** No `party` record after 22:45. The workers' whys: "fallback (nothing else is open to Second; the
  stage's fallbacks)". 23:04 to 10:45, beside two Corrupted Owlbear spawns and art_of_teleportation's last potions
  (closed 07:45): Second 746 and Fourth 752 bass, Third cooking and 361 fish, First 3,005 and Fifth 2,992 task kills and
  852 eggs; no Health Splash brewed after 22:38. The 00:00 World (`logs/world/2027-01-02.json`): Health Splash 459,
  Sunflower 54, Nettle Leaf 3,713, Algae 3,544; the three Healing Aura Runes, the Hell Reaper and three Darkforged
  Plates banked; `farmSets` null.
- **The cost.** 8 pages of 24; 12 hours of the farm lost by 10:45 and 12 more to run; at 23:03 the same World gives the
  same 77% and, one gate in a few, the same day again.
- **The trios, 01-01** (`party` records, Health Splash a win): First, Second, Fourth 17.2; Fifth, Second, Fourth 18.2;
  First, Fifth, Second 31.6 at 83-85%; First, Fifth, Fourth 26.8 at 84%. The whys' chain a win: 5,117 s (02:33) against
  6,924 s (08:48) and 7,021 s (22:21). The potions bind the farm (146), and the order is by members, not by what a win
  drinks.

## Where this starts
The top of `origin/rework` (`d1af280`: S10-23's landing, plus the chat's notes) — name it.

## The change
- **A. The farm's plan: the best the three can wear, clear of the gate.**
  - For a trio the plan is the better of the plan "held" and the search's kept sets — the higher p as the gate will read
    it, at an equal p the less chain a win — never the first the floor admits.
  - The plan a farm's step is written on is rated as the runner's gate rates it (`keptFarm` says "rated as the gate
    rolls them"; say why the 22:30 party's gate still read under its plan: the rolls and their seed, the stacks as worn,
    full HP — 30 minutes). What noise is left after that is a named margin: a farm's chunk starts only on a plan that
    clears the floor by it.
  - Of the trios free now whose plan clears it, the one that pays the least chain a won fight (its seconds over p), not
    the first in the order; the order breaks a tie.
  - No trio clears it: the farm waits, said, with the best plan's number ("the party (Sandwhisper Empress: First,
    Second, Fourth) waits: its best plan wins 77%, under 75% and the gate's margin"), and C holds.
- **B. A party's gate block is the plan's.** `kill:<boss>@<name>` holds a member out of a party only while the set the
  candidate plan gives it has the block's `fightSig` and the member its level — `reach.ts braked`'s reading, in
  `partyChoice`'s `may` and the raid's two `free`. `farmSearch` searches on through such a block (its `may` reads the
  members' gates only): a refusal is the moment another set is wanted. A `raid:` block and a brake's tally are as they
  are. The three stored blocks need no drop at boot: say in the report what each meets on the live World after B.
- **C. The farm's needs outlive a refusal.** While a listed drop of the boss is open and all that holds the farm is a
  block of its members or a plan under A's bar, the boss stays a farm boss for its needs: `farmPotions`, its keys and
  the kept plan's pieces are asked as on a playing day, and no worker's decision is `fallback` with the farm's potions
  short.
- **D. Say, change nothing** (30 minutes, the latest World after A-C): each of the four trios — its plan's p as the
  gate, the Health Splash and the chain a win, the seconds a win — and which A takes; why the held plan of 22:56 dealt
  Second the tank's set (what First, Second, Fourth and the bank held that minute: the 22:48 `end` records, the `wear`);
  the wins a day the potions of 146's D now pay on A's trio, and the date of the 24th page.

## Rules
- **No request to the game.** The logs, journals, `logs/world/` and a copy of `.ammo/storage.db` are read from the live
  folder, never written. `stage.json` is read, not edited. No whole-road run. `decide()` stays pure on the World.
- A lone fight's gate, brake and block are not changed. The raid's choice is changed by B's reading alone: say every
  raid check that moves.
- A hunt for a cause has a cap of 30 minutes: past it, say what was read and repair by the rule.

## Proof
1. A check, red on the start: a trio whose plan "held" the floor admits at 77% and whose kept sets rate 95% — the farm's
   plan is the kept sets; with the kept sets gone and the held plan inside the margin, the farm waits, said.
2. A check, red on the start, on `logs/world/2027-01-02.json` (the three blocks stored, the runes, the Hell Reaper and
   the plates banked): the farm is a candidate — a party whose sets differ from the blocked ones and clear A's bar, or
   the wait, said — and Second's, Third's and Fourth's decisions are the farm's leaves or brews (146's order), none a
   `fallback`.
3. A scenario on the fake, red on the start: a farm party's gate refuses; its members are blocked with their sets; the
   next decision takes another plan or waits; the potions are brewed meanwhile; the farm plays again within the hour of
   the fake's clock, not a day later.
4. The two-fighter trio against the two-thirds trio on one World where both clear the bar: A takes the cheaper chain a
   won fight.
5. `s9-decisions --compare` against the start: say every row that moves and why.
6. The gate; the reference follows: `docs/arch/planner/farm.md`, `party.md`, `needs.md`, `docs/arch/fight.md`,
   `docs/arch/planner/core.md`; `check-docs` green.

## The report
`tasks/147-the-farms-plan-and-its-block.report.md`, its row in `docs/tasks.md`: A as built (the plan's rule in one
sentence, why the gate read under the plan, the margin and its number), B (the four reads, what the stored blocks meet),
C, D's table and dates, what was left, whether a restart is needed and the hours it may not be.
