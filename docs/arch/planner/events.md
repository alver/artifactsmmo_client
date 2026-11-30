# The planner: events

- **Events (task 013, `src/plan/planner/events.ts`)**: event work has one writer, the `event` interrupt — a target with
  an `event` gate is never a step (`rank()`), nor is an event-only material's `src:` leaf, nor an event input inside an
  objective's own step (`inStep`). A spawn counts when its content serves open demand (`eventDemand`): an open objective
  that kills its monster (or a drop of it) or gathers a drop of its node, and what an open parent's bill (objective
  parents, gear pieces) is short of of an event-only material from it; one action serves all, so the demand is the
  largest in actions; it "can still pay" when the achievement (a material's parent) completes by the deadline at this
  event's calendar with everybody that can ever be a member (`possibleMembers`: a node's skill or the lane's role; a
  safe win now or within ten levels by `winLevel`; a free route; no boss — a toll or key event has a layer gate,
  `targets.ts placeGates`). `eventMembers(event, world, busy, demand, trips)`: every owned character that is on, not in
  a group, not on another spawn's trip, not after 22:00 UTC with its offering open, meets the gate (a safe win from its
  pool, the node's level), reaches the tile with 15 min left after the walk and the reset — the one that brings the most
  actions first, each on the pool less the earlier members' sets, while the demand left exceeds what the members bring;
  two spawns at once: the better-scoring demand first (`eventPlans`, the second spawn's members on what the first's
  left). **Task 023, settled point 2 (c) and (d)**: a member's set, kills and take come from one stock (`events.ts
  stockWorld`): what its take may draw after its reset — of a potion or a food the bank less the others' reservations
  (`stock.ts available`, the members before it included) plus its own bag and worn stacks (the reset banks them first);
  its kills are the lesser of what the spawn's time gives and what that take pays for at its forecast's use a kill,
  MARGIN kept (`paidKills`, as `consumables.ts fightTake`), the demand left goes down by that number, and the line says
  it ("≈6 kills in 10 min with 87 Health Potion (its stacks buy 6; the spawn's time 35)"); a member whose stacks buy
  fewer than `SLIVER` 5 kills is none ("its stacks buy N kills"). A member already on its trip is booked with its trip's
  set and, while its reset is still to run, its take (`Trips`, from the queue: `eventorders.ts tripsOf`), and counted
  for what it carries (no second take inside a spawn); a member's set is booked beside its step underneath's `wear`,
  never over it (`withSet`). `scripts/check-event-stock.mts` on the bandit camp trip of 06:00 UTC on 11-22 rebuilt
  (`scripts/fixtures/world-2026-11-22-0600.json`), scenario `event-take-pays`. The forward model's shares
  (`sharesOf`/`stretch`) follow the capped kills: they read the member's `actions` and `use` (its kills × its seconds a
  kill). **An event in the score is a calendar** (`calendar`: whole spawns needed × the mean gap `gapSec` = (rate +
  duration) min × `SPAWN_LOG` 1.64, measured on the log): an event achievement sits behind its lane's level in a bundle
  (its hours the members' character-hours, it fits when road + calendar fit; the members at that level: a gathering
  lane's role holders, the fighters that win by then), a bill's event-only material adds its calendar to the parent's
  hours (`materialCal`; ∞ with nobody: the parent waits, and `waitingOf` says "an event" only then or when it does not
  fit), an event monster's kill objective has gear by need like any other. The forward model attends events by
  expectation (`sharesOf`/`stretch`: a member gives the share usable seconds ÷ mean gap of its time while the demand
  lasts; the step takes that much longer; the work is applied after it as a kill or gather step's — `Played.events`);
  `config.events` 0 (row E only, potionK's rules) makes an event a wall again. The runtime's World counts a running
  `ach:` step in flight only for what it still has to do (`worldOf`, settled point 9). **Task 048 (A; the planning chat,
  11-29: the demon's hour)**: the demand counts too every material a **listed piece** (`stage.json` `pieces`) is short
  of that the content drops, event-only or not — the demon's obsidian beside its horns (`materialNeeds`; the shortfall,
  in actions of its static source, turned into actions at this content: `perUnit`), the line naming every piece it is
  for, such an item fitting by the stage's call; a member's kills are capped by its potions only (`paidKills`: short of
  food it goes and rests — 11-29: First's take emptied the trout and Fifth, admitted, was "its stacks buy 0 kills"); **a
  fighter goes also where the content gives it no XP** — 035's guard is the fighter's step's (`decide.ts`), not the
  trip's: the one exception, an event's hour; **a member stays until the event ends or its demand is covered**
  (`eventorders.ts ownedEvents`: a spawn nobody needs any more ends its members' trips — the reset and the fight go,
  `tripOf`'s way back stays —, `plan: event <code> — its demand is covered, the trips end: …`; scenario
  `event-covered`); the Stage card names an event's drop by its event (`needs.ts NeedShort.event`, `events.ts wouldGo` —
  the live spawn, else one assumed up now): "4 Demon Horn (event: Portal (Demon), not up; would go: First, Fifth)", not
  "kill: nobody".
