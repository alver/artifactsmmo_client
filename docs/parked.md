# Parked

The planning chat's file, ≤ 15,000 characters: what is known and waits, by the area of `docs/arch/README.md`; what
no longer holds is deleted. Sources: a report (NNN), a decision (dN) or an open question (oqN) of
`docs/archive/rework-2026-11-30.md`.

## service
- The journal keeps a step's totals, not its actions' order: a reset's withdrawals and wears, a walk back mid-step
  are in the raw log only (016).
- The meter is in memory: a step re-attached at boot ends `partial`; its `end.wall` counts the downtime (016).
- A party member's hours are metered `wait` (the leader alone acts), so the page reads the farm as standing
  (12-14: Second 7.3 h, Fourth 7.5 h a day); to book as the party's fight with the next engine task.
- No record for: a spawn whose verdict is never set; a level passed while the service is down; a merchant
  interrupt's sales by code (016).
- `made` sums what a tidy step's recycles gave back over its codes; a fight's turns and HP are not metered (016).
- The meter's bucket for characters the planner does not own is never cut (016).
- Nothing rotates the raw log: about 21 MB a day (016).
- Parked: the service's own checkout and the merge to `main` (d38, d47; plan § 8).
- `status.json` is written by a rename, which fails on Windows while another process holds the file: that
  minute's write is dropped, so a status 2–3 minutes old does not yet mean the service is down (d44).
- The raw sink remembers its directories: a `logs/raw/<day>` deleted while the service runs loses that day's
  later lines until the restart (d44).
- Guessed (016): the meter's side of the report's comparison; a made-up day of 134 kB; the snapshot
  fixture is composed.
- No journal record of a hero's `hold` (who, from, to, status) (058).
- The status lacks the characters' gold, the tasks' gold and a step's rule (`reason.rule`) (058).

## sync
- `reconcile()` and the planner's boot both read `/my/pending_items` (008).
- Stale: `docs/game-actions.md` (~2,000 actions an hour where the API allows 5,000; 32 actions of 35; the group fight
  without `participants`) and `CLAUDE.md`'s ~2,000 actions (004).

## runner
- A `buy` of more units than the bag holds answers 497 and would walk bank ↔ merchant forever (003; reasoned).
- A full bag is found only at the destination: every full bag pays a round trip (003).
- A helper's bag full of protected raw material with a second raw material missing pauses the queue ("inventory
  full of protected working stock") (003).
- Movement costs 5 s a tile; `queue.ts trainRecipe`'s field seconds do not count it (004).
- `route()` takes the first transition found between two regions, not the nearer one, and the fewest transitions,
  not the least time (006).
- The Enchanted Forest is taken to be entered and left only through its transitions: unproven (006).
- Three pairs exist twice: `nearestSpot`/`travel` and `loopkit.ts nearest`/`nearestBank`, `fightRec` and
  `queue.ts forecastVs`, `craftsPerLevel` and `queue.ts trainRecipe` (007).
- Every 90-minute chunk starts with a full bank reset, also on the same target (kept for a fighter's drops) (007).
- A restart repeats one action of a running fight, gather, turn-in or claim: its counter is written after the
  cooldown wait (012; 047b counts crafts, recycles, trainings and sales at the echo).
- Branches only an old item shape reaches: 018's table "What is left", with `path:line`.
- A `train` of a gathering skill or of combat ends in `runTrainCraft` and pauses: nobody writes one, boot drops a
  stored one (018).
- A character that is off still runs a stored queue of surviving kinds after a restart (018).
- Teleport potions are not used (recall_potion, forest_bank_potion only read; the seconds saved not measured); the
  chat proposed to postpone them, Alex's word is open (045's A).
- A request in flight when the process dies is not counted (047b).

## gear
- The 478 handler drops the whole stack from the local bank until the next echo (`exec.ts`; audit D.2).
- `jobgear.ts junkOf` banks equippable items no slot wants unless `keep` names them, gear carried as a material
  too (003).
- By design: a gear swap at the bank does not empty the bag, so a fighter's drops reach the bank only when the bag
  fills, at a reset or with a helper's delivery (003).
- A made piece goes to whoever resets first: the larger part of the duplicate gear (011).
- Banked potions ride on fights that do not need them: a utility slot holds a stack used 0 times (011).
- The XP pick's set is not chosen by XP a second. Measured on 12-01 (067's A): at the picks of 44 and 43 every wisdom
  piece but one costs more seconds than it pays XP (Fifth's Piggy Armor: +1.5%), so it is not built. To measure again
  when a pick changes (the Wolfrider, a short fight): the objective as 067 built and reverted it (its report).
- The capped three-weapon solve leaves a banked axe out above a fighter's level (053's decision 4).
- The cultist alchemist is not reached: it needs a Cultist Cloak carried, on no stage's list (051's T1).

## fight
- The UI's simulator (`sim/combat.ts restSeconds`) and `docs/audit/domain-rules.md` rest at 5 HP/s; the docs: 1 s
  per 1% of missing HP, minimum 3 s (004, 012).
- `fightRound`'s refusal says "not a safe win" for an expected-mode loss (010).
- Two restore potions fire together in the simulator; the game may fire them one at a time (010).
- A need's potion set searches at most twelve potions, by code (`bis.ts chooseGroup`): from alchemy 40 the minor and
  small health potions and the antidote are never weighed (014).
- The solve cache keys a set on a potion's presence, not its quantity; a step's kills are capped by the stock, its
  price is not (014).
- Pigs are a safe win only with First's own mushstaff, which is not in the bank (007).
- Fifth's second ogre fight of 11-20 22:41 UTC was lost with 8 of 9 worn potions drunk: a forecast miss, not a
  stack run out; only `validate.ts`'s record says how far off (014).
- The solve's miss on the whole pool: 73.5% where the gear alone solves to 77% (027g, d77).
- No one potion-free verdict for every monster (as 032b made for a boss; frozen by d89): a bill admits a kill with
  potions where the step fights potion-free; what to do with the potion stock is Alex's (d88).

## ui
- The UI bundle carries the core: `src/state/planner.ts` brings it in (389 kB, 009).
- The Monsters table's last column and the skills card's fifth grid track are wider than their content (018).
- The Stage card's "h of steps" counts no interrupt (events, offerings) nor a re-attached step's seconds before
  a restart (d84).
- The Items tab's footer still says "by hand" (`TableTabs.tsx:423`) (057).

## outlook
- Whether the outlook's road holds: each `outlook` record's next ten completions against the journal's `ach`
  records (oq21).
- The forward model raises max HP with a level but not the bag: its food cap stays a third of the first bag (015).
- The forward model buys no pearl or backpack and models no bag space or prospecting (044's D4).

## data
- The atlas has no kill time and no farmable set for nine normal monsters of level 45–51 and five bosses;
  `monsters[].minLevel` ignores access; `gatherTrain.alchemy` is empty for 16–19 and 31–39 (004).
- `GET /raids` (the raid schedule) is not read; it needs Alex's leave (oq51).
- After a node upgrade into a new folder `scripts/board/register.ps1` is run again (the path is fixed at
  registration); `run.vbs` is VBScript, which Windows 11 is retiring (d67).

## checks
- The check's gear table attributes some copies to the step's `for` when the needs moved in between (009).

## scenarios
- `train-hunt-verdict` proves the runner, not that the planner writes such an item (d58).
- The fake gives no XP and no levels: no scenario exercises a level sample or a block released by a level-up (008).

## planner/core
- The season's end is not published: 2027-02-24 is the working deadline; if the four months run from the opening
  (10-31), it is a week later (oq49).
- `world.current` holds only the planner's characters: with one on, it sees no other's step or reservation (008).
- `left` comes from the last achievements read: a short tail step of an objective can be decided twice within the
  read cap (008).
- Two string couplings: the outage hold is known by its note text, "ended empty" by the `skipped: ` prefix of the
  activity log (008).
- A level step's craft sample is set against a craft-only estimate (117 s against 3 s); a level step triggers no
  achievements read (014).
- A drop objective's step is at least one item (a goblin guard foot: 18–25 h of kills), not chunked in actions as
  `src:` steps are (012).
- Favor drops are not counted (`perOf` knows no character); several characters accept the same combat offering and
  race for the bank's items (010; 045: accepted for now).
- Guessed: `STALL_SEC` 20 min or 5 × the unit; `BLOCK_MS` 6 h; the brake 6 of one target, 20 of any in 10 min, held
  30 min; three strikes; six reads an hour; an offering retried after an hour (008, 010).
- Steps persisted by 008 carry no `wear`: they reserve no gear until they end (008).

## planner/needs
- Many tiny supply steps: a `mat:` craft of one to ten bars is 5 s of crafting behind a bank reset (009).
- An objective's own craft step in flight is not subtracted from its demand (`supply.ts`): the shortfall is
  over-counted by one step's materials while it runs (011).
- Not traced: whether what a running `src:` step has gathered counts twice, as bag stock and as its units in flight
  (014).
- A supply line's "N short" sums every parent's shortfall and names the best parent (015).
- Guessed: the wall reading; `NEED_RATIO` 0.85 and the ten-level horizon; the solver caps (3 and 6 a slot); a craft
  at 5 s; the coins-spent variant as spending's measure (009).
- A worker's worn asked piece is not handed to the fighter that asks it: a new one is made (053's decision 2;
  054's C, decided by the chat, not built).
- Alchemy has no tool need; its crafting cut (−40%) is not counted (046's D3).
- `stock.ts reserved` counts a running step's whole `withdraw` after its reset took it, so the runner sees the
  bank short while a fight step runs; an open parent's bill is no reservation (an offering may take its plain
  material); a train loop's `sourceOne` withdraws whatever is reserved (d58).

## planner/prices
- `fleetSec` prices a kill by the highest-level character that wins it, not the quickest; `firstWin` and `winLevel`
  take a win to hold at every higher level; `roadRate` ignores monsters above the road's top level (009).
- A kill source inside a craft step fights with `take: {}` while its price counts the pool's potions (014).
- The bill and `fleetSec` keep the static source: a miner's `src:diamond_stone` ran ~30% longer at the coal rocks;
  no credit for a node's other drops (012).
- A reset that strips a whole fight set costs 120+ s of bank moves; `STEP_BANK_SEC` is the median, 42 s (012).
- A gear craft's level costs 5.7–8.4 × the model once the bank's stock is gone, 0.3–0.6 from stock (023; oq6,
  oq41).
- A training's runs are priced at wisdom 0; the craft set's 365–415 make play 27–29% quicker (064; 067's C,
  measured, not built: one factor a lane, so no pick moves, only the training's hours).
- `KILL_LOG` 1 and `KILL_LOG_013` 0.88 are printed, not pinned, since 021; to be measured on the journal's kill
  steps (oq13; 012, 014).
- Guessed: combat hours to a gate from the atlas's plus set; a kill's bundle level from its safe level; 1.5× actions
  for a rare drop; `GATHER_LOG` 1.05; offerings 10 a day, 20 min; 1.95 h a task; `craftK` 0.1, 60 h above 40;
  zero XP over 10 levels above (gaps 11–16 unseen); the log's bank of by-product ingredients (007, 012).
- The XP pick's fed price: `fedPlan`'s chunk price is 15–40% under, and the pick is priced without the step it
  sends and its trip (`stepSec`) (051 A.3, 052 D, 055 C).
- `xp.ts unitActions` is copied into `offerings.ts`; `FIGHT_SEC` 40 s still prices a drop fight in
  `xp.ts fieldSec` (d58).
- A kill step has no fixed cost in the plan (about 110 s measured); `codeSec` prices a source without asking
  whether the fleet meets its level (d46).

## planner/food
- Cooked food deposited by a step's tail is withdrawn by the next fight step 13–48 s later; food is 9–21% of a
  fighter's time (011).
- Guessed: potions a fight by the forecast; by-products in `potionSec`; a boost or antidote once a fight; `BREW_MAX`
  45; `HORIZON` 2, `MARGIN` a fifth, `NEED_RATIO` 0.85 for consumables; `USE_SEC` 4.5 s (010, 014).
- The cooking holder fishes only while the kitchen asks for raw (048's D3; no answer on file).
- First's short steps on chicken and gudgeon, the stock already cooked (052's decision 2).
- A Health Boost Potion in a fight alone: 051's decision 3, no answer on file.

## planner/bank
- Worn-only codes move through the bank: every reset strips the worn set into it, so the free count moves by a few
  slots a reset; with no slot the stripped piece stays in the bag (015).
- Guessed: the ladder doubles; the season's codes (179 with the tidy); `TIDY_BELOW` (15 then, 40 now),
  `EXPAND_BELOW` 10, `TIDY_MARGIN` 10; "no solve today picks it"; a recycle's returns (015).
- The three changes that reach the replay (the bag cap, the food that fits, the sell floor) were not run apart
  (015).
- The boot line of 11-21 08:49 UTC that called Wooden Shield and Iron Armor outdated was reasoned, not recomputed
  (016).
- The bank stood full on 12-01 (150 of 150 codes; the expansion at 112,000 is not bought): task 062 cleans it. What
  a full bank does to a step — "the bag is full" on two refused pieces, the same step taken again at once, the
  cook's raw left in its bag — waits for task 063 (`docs/state.md`, "Next").
- Read-only in 062's report: the codes the five wear that the bank holds no stack of — the slots a set swap needs.

## planner/money
- A key is not made by supply (a way whose key is not banked stays shut); `mayFor` opens a paid way to any
  character with the fare in its pocket; `plannedSet` leaves the bag and the artifacts as worn (d46).
- A parent that buys waits whole for the merchant (049's D2; 053 exempts a fighter at its wall).
- A purchase is made whatever its gold, however far the merchant's next visit (050's D2; 053's wall the only
  bound).

## planner/events
- A trip fights or gathers until the tile goes, also for a handful of drops (`tripOf`: `times: 0`); the forward
  model caps the event work at the demand (013).
- An event trip is not a `Step`: its set is not reserved between the poll and the member's reset; `sent` lives in the
  process: after a restart a removed member can be sent to the same spawn again (013).
- Closing the gate is in no calendar while one of its three monsters has no member: its 500 demons are never fought
  (013).
- A trip and a fight step carry one stack of a potion; the forward model's event work is not capped by it (014).
- Whether gems let a non-member spawn an event shows at 50 points (oq52).
- Guessed: `SPAWN_LOG` 1.64 (33 spawns in 69 h; measured again at every log read: oq33); the kill seconds at an
  event; usable seconds; no two spawns overlap; "can ever be a member" looks ten levels up (013).
- A member's cap follows the forecast (2.68 times too little at the bandit camp); an on-trip member's
  pending reset is read from the queue item id ending `:0` (d58).

## planner/tasks
- The offering hunt lost 10 of 164 fights on 11-19 (Fourth 5 of 41): under one in five, left as it is.

## planner/stage
- The rules the stage made idle are not cleaned up (plan § 8).
- `stage.ts`'s head says `gathering` narrows "nothing" (057).
- The asked needs on the Stage card leave out tools and bags (`stage.ts stageTick`) (058).

## planner/party
- A party's other members keep their own bag and artifacts (044's D5).
- 042's B and C wait with the party (042).
