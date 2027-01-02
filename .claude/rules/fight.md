---
paths:
  - "src/sim/**"
  - "src/plan/bis.ts"
  - "src/plan/planner/{reach,party}.ts"
---
# The fight: simulator, verdict, solve
- `simulate` costs about 2 µs a fight: the set solves and the atlas call it hundreds of thousands of times. Hits stay
  cached per side and the turn mechanics module-level (no closure a call).
- A fight's p is seeded by what the fight is (`fightKey`): the same fight gives the same p in every process. The
  planner's solve and the executor's gate read that one number. Only a farm's plan reads stricter: the mean of its gate's
  fresh samples (`party.ts asGate`) at the floor plus `FARM_MARGIN`, so it never admits what the gate refuses.
- Admitted is one test (`reach.ts admits`): p at the floor `config.risk.minWin`, no timeout, the way back's fares
  paid (an event's trip behind a fare keeps none: `admitted(…, trip)`), no brake. Every path that decides a fight reads it.
- The objective is the expected seconds a win at the floor, never HP remaining (`check-planner` keeps both traps).
- The solve cache serves only an equal key: everything `bestInSlot` reads is in `solveKey`. A new input of a solve
  goes into the key, or the same World stops giving the same road.
- The planner's solves do not read what is worn (`worn: false`), except the worn pinned artifacts (`fixed`).
- A loss is an outcome: the item goes on. Only the brake (`braking`, judged against the floor) or a gate that
  refused (`blockFight`) blocks a monster.
- An effect the docs leave ambiguous has its reading recorded in `src/sim/effects.ts` (`MODELED`) and pinned by
  `scripts/check-effects.mts`.
- A party of one is `simulate()`'s fight to the unit (`check-party` case 1).
- The party's potions are taken by no fight alone (`soloQty`, `partyQty`) but against a monster the stage's `alone`
  names (`soloKept`); a raid piece (`party.raidPieces`) by no
  pool but the raid's (`decide.ts setPoolOut`, `party.ts stockOf`); an event's stock by no fight but its
  spawn's while the fleet holds no more (`World.stocks`, the pass before's: no solve reads the demand).
- A party's plan never takes the bank's potions as free: each at its chain (`party.ts potSec`), a loss at its cost.
- Reference: `docs/arch/fight.md`, `docs/arch/planner/party.md`.
