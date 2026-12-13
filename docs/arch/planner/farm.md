# The planner: the farm

A listed boss after its first kill, farmed with the stage's thirds (`party.ts partyChoice`, `farmPlan`, `farmPotions`); the party
itself — its verdict, sets, step, runner and potions kept — is `docs/arch/planner/party.md`'s.

## The farm
- `party.third` a list (`stage.ts thirdsOf`): a capped fighter's `partyChoice` farms a listed achievement's boss after its first
  kill — a kill objective's (open or done) or a drop objective's — while a listed drop of it is open or a third under the cap gains
  XP there at the party's average. A name: no farm.
- Its party (`farmPlan`), the first that passes: a capped fighter and two thirds, then two capped fighters and a third (no pair) —
  members free to come (`pulled`: nothing running, the farm's own party, or a step it stands above: a worker's lone fight,
  fallback, today's rule, a need's, gate's or tool's gather or kill; a capped fighter's trainings, task, free pass; never
  `World.away` or another party), all reaching the boss (a carried item, the cloak, its own or the bank's, counted together: short,
  the next party is tried), a third gaining XP (each, but with a listed drop open), the plan "held" on the bank less a spawn's
  stock at the floor. A decider not in it takes its own next work.
- The boss paying its thirds the most XP a second (potions at their chain, shared; a capped member's XP and pick 0; a tie to a
  listed drop's); a chunk, capped by what it may drink (`farmKept`: less a raid's window, a spawn's stock and every potion the stage's `alone` names, the
  island's; its plan is solved on that bank too); none for a win: the
  boss is passed over, and with none playing the step says "the party (Rosenblood: First, Second, Fourth) waits: the potions: …".
- Its place: rule `farm` (`docs/arch/planner/order.md`); its potions a need (`docs/arch/planner/needs.md`).
- Under an event's order: the farm's step and its fight item carry `farm` (`PartyStep.farm`); a member a spawn asks is not busy
  (`eventorders.ts busyOf`) and takes the spawn's order (`state/planner.ts interrupt`: a party member's only interrupt but the
  group's); the others wait at the boss for it, the planner's stall bound ending the step for all. The forward model stretches
  the farm's leader's step for its spawns as any step's, its members' shares to the same end.

## The workers' free hours (rule `lone`)
- In the worker's order, in the fallback's place alone (`docs/arch/planner/order.md` 13a): a worker under the cap whose fallback's
  lane stands at the stage's number (`gathering`) and whose product nothing asks — no leaf of its decision's parents, no listed
  objective's gather, no `offers` line, no food the fighters eat (the cooking holder's fish keeps its fallback) — takes its own XP
  pick alone (`pick.ts pickMonster`): its set from the bank at the step's reset, the fighters' floor, fed as a fighter's kill but from
  the cooked stock above the fighters' day only (`consumables.ts fedNeed`: each food they eat scaled to what stands above `day`);
  it calls no cook (`hungry` reads the fighters) and buys nothing; unfed it rests. No fare for filler: its pick sees no
  conditional transition (`config.tolls` 0 for it: no key or fare) and no teleport item of the bank's (`reach.ts wayIn`), and from the island side only a fight
  its free route reaches there. At the cap, with no stage or none of that: the fallback.
- The farm pulls a listed third from that step as from its fallback.
