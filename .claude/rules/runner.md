---
paths:
  - "src/state/{queue,exec,loopkit}.ts"
  - "src/plan/{queue,route,jobgear,consumables}.ts"
---
# The runner, its items, gear from the bank
- A runner owns its storage key: hydrated at module load before its persisting `effect` first runs, both only
  `if (IS_SERVER)`; never routed through `persist.ts` (an import cycle).
- `haltQueue` persists `running: false` at once: a reload never resurrects a stopped queue.
- Every item is skip-if-satisfied, so a restart resumes mid-item; a purchase is recorded on its item the moment it
  succeeds, so a discarded tick or a restart never buys twice.
- A failure pauses the queue, but: a missing map target skips the item; a bank race (404, 478) re-plans and 461 is
  waited out; 486 is held and retried; an outage (code 0, or a code ≥ 500 `docs/api/openapi.json` does not define)
  is held 60 s and retried. A code the document defines is the game's answer and takes the error path.
- A gear swap is not a bank-off: outside a reset it deposits only junk gear and the room the swap needs, never
  `keep`, never an unmet want, never gear withdrawn to wear and not worn yet.
- A deposit leaves in the bag a code the bank has no slot for; a 462 is an answer, never a pause.
- A worn pinned artifact is never removed where it is pinned (`stage.ts wisdomAsked`), elsewhere only at a reset; artifacts
  are distinct (485 "already equipped").
- Food never pauses a queue: no food, it rests. A food that is another recipe's ingredient is never eaten, an
  ingredient of a gear recipe never cooked.
- A potion set is adopted only on a material forecast gain: the solver's fills-a-slot tiebreak alone must never send
  anyone on a brew.
- For a character the planner owns, nothing is brewed, cooked or gathered inside an item: it wears its step's set and
  eats and drinks its `take`.
- Automation never recycles a product of a rare ingredient (`autoRecyclable` in `src/plan/xp.ts`), but a train
  loop's product holding a coin's material or of a recipe the stage's `train` names (`trainRecycles`).
- Behind a fare no deposit sweeps the way back's fare from the pocket (`loopkit.ts wayBackFare`).
- The harness fails a bounce: a withdraw of a code, then a deposit of it with only moves between.
- A cooldown is waited by the game's clock (`cooldownLeft`), not the local one.
- Reference: `docs/arch/runner.md`, `docs/arch/gear.md`.
