# Gear from the bank

## The rule
- Gear is never crafted or acquired for a character: the bank is the single source of truth. A job's set is chosen from
  what is owned now (bank ∪ bag ∪ worn, `jobgear.ts ownedQtyOf`) by `src/plan/jobgear.ts` and worn one action at a
  time by `exec.ts gearSwapStep`.
- `jobgear.ts` is pure (catalog lookups, no signals, no API): `jobGear` maps a job to a set, `nextGearAction` is the
  stateless differ that turns worn against desired into the one next action, re-derived from live state every tick —
  so it is restart-safe and heals itself when two characters race the same bank stock.
- In a desired map an absent slot is unmanaged and `""` strips the slot to the bank.

## The bank reset
- A gear-managed job starts with a full bank reset (`gear` item with `reset: true`; the `reset` mode of
  `nextGearAction`): at the bank, deposit everything — the whole bag but `keep` and what the set itself needs, all
  pocket gold but a trip's fares (`opts.gold`) — strip what the set does not wear, utility stacks included, then
  withdraw and equip the best set the bank holds at that moment.
- The reset's map is `{ ...RESET_UTILITY_STRIP, ...desired }`: the utility strip is an underlay, so a fight set's
  potions survive and every other job strips the utility slots.
- A planner's reset item may carry `off` (`Step.off`: a worker's piece handed to a fighter, a fighter's banked copy;
  `docs/arch/planner/needs.md`): `jobgear.ts withOff` strips a slot whose set names such a code, or that the set leaves
  alone while the character wears one — whatever the job's own solve keeps (a gather set keeps a prospecting armor).
- With no set at all a reset strips every slot (`stripAllMap`), but a fight's, which pauses ("can't plan gear vs … —
  unknown monster"); outside a reset a job with no set keeps the current gear.
- An owned step's reset puts exactly its planned potions into the utility slots (`nextGearAction` opts `utility`: a
  worn stack of the same potion topped up or trimmed, the top-up kept out of the stash), its planned food into the bag
  (at most half the bag; a stay's whole take, sized in the bag's room after the drops: `docs/arch/planner/food.md`), and its fares
  into the pocket; the gear item of a `pl:` step reads the `take` of the fight
  or gather item right behind it (`queue.ts takeOf`). Keys and carried items ride `keep` (`docs/arch/planner/money.md`).

## A set for a job (`jobGear`)
- A fight: the bank-only BIS solve (`bis.ts bestInSlot` over the owned pool, no craftable pieces), its utility slots
  in the search (`docs/arch/fight.md`). The solve always returns a set — the longest-surviving one when nothing owned
  wins; whether to fight is the gate's call.
- A gather or a craft: a per-slot argmax over the non-combat effects (an owned character's on the bank less the others' bookings,
  `exec.ts freeBank`). A gather wants drops first (prospecting, and a
  non-tool cooldown cut such as the `altar_doll`'s counted as 100 PP a 10%), wisdom second; a craft wants wisdom and
  the cut. A slot that scores nothing is stripped, so combat gear goes back to the bank. Of equal scores a way-in item
  (`jobgear.ts wayIns`: a conditional transition's `has_item`, the Cultist Cloak at Rosenblood's door) goes last — its reset
  sends it back to the bank for the farm (`docs/arch/planner/farm.md`) —, then the higher item level, then the worn one, then
  the code. A fight's solve keeps what it picks.
- The weapon slot of a gather or a craft takes the tool with the largest `<skill>_gathering` or `<skill>_crafting` cut;
  ties go to the higher item level, then the worn one, then the code — never map order.
- A craft's set: a planner's craft or train step starts in it (its reset's job is the craft); a run's XP counts its
  wisdom (`reach.ts craftWisdom`, `docs/arch/planner/training.md`); the train loop wears it again after a hunt or a
  gather where the XP pays the swap (`queue.ts craftSet`, `docs/arch/runner.md`).
- The artifacts of every set are `artifactsFor`'s and the bag `bestBag`'s (below).

## The differ (`nextGearAction`)
- One action a tick, in order: (reset legs) → unequip mismatches → equip from the bag → withdraw from the bank → stow
  replaced or junk gear → the bag last. Equip and unequip are batched, one request for several slots.
- Like slots (the two rings, the three artifacts, the two utility slots) are interchangeable: a wanted piece already
  worn keeps its slot. Artifacts are distinct (the game's 485 "already equipped"): a repeated code drops the losing
  slot from management (`dedupeArtifacts`).
- A wanted piece nowhere to be had (not worn, not in the bag, not banked) leaves its slot as it is, so a frozen map
  naming gear not made yet is safe.
- A utility slot takes a whole stack (`UTILITY_STACK` 100, the game's cap) or the planned quantity; an emptied slot is
  re-filled from the bank on the tick after it drains. A map that does not name the utility slots leaves them alone.
- The bag is swapped only at the bank, the junk stowed first, and only when the load survives the capacity shrink of
  taking the worn bag off.
- 483 at an unequip ("not enough HP to unequip"): the character heals a step (a unit in hand the deficit covers, else
  rest) and the next tick retries; a fighter under a quarter of its HP heals before any swap (`exec.ts recoverFirst`).
- A withdrawal answered 404 or 478 (another character took the stock) drops the codes from the local `bankItems` and
  re-plans next tick.
- A gear swap is not a bank-off: outside a reset it deposits only junk gear (replaced, or wanted by no slot — at the
  bank, never a trip of its own) and, on the bank tile, exactly the room the swap itself needs (`roomOf`: a strip, a
  withdrawal or a bag change that would not fit; never `keep`, never an unmet want), so what a sourcing path has just
  withdrawn is not sent back (task 003). Loot leaves the bag through `bankOff` when the bag is full, and through resets.
- The swap's `keep` adds a brew's or a cook's pending ingredients (`brewKeep`, `foodKeep`) and the codes the bank has
  no slot for.
- The harness fails any scenario with a bounce: a withdrawal of a code, then a deposit of it with only moves between
  (`docs/arch/checks.md`).

## Mid-job trips and self-heal
- A full bag mid-job goes to the bank (`exec.ts bankOff`): loot and pocket gold are deposited (a trip's fares stay),
  then a stay's food is topped back up to its take (`StepCtx.refill`, `queue.ts stayOf`: a spawn's trip, a party's, a toll's, a fight item's `stay`; a unit of room kept; a race for the stack
  leaves it); worn gear stays, `keep` stays, and so does the gear a swap has just withdrawn to wear and not worn yet (`exec.ts
  toWear`, cleared when the swap converges; in memory, so a restart costs one withdrawal at most) (task 027f).
- `otherCargo` applies the same test to the train item's and the task loop's own full-bag checks, so the next tick
  equips the gear instead of banking it.
- `bankOff` throws "inventory full of protected working stock" when nothing in the bag may go, a `BankFullError` (the
  item ends) when nothing in it has a slot in the bank, a `NoRouteError` (a skip) when no bank is reachable; a code
  the bank has no slot for stays in the bag (`loopkit.ts deposit`, `docs/arch/planner/bank.md`).
- Self-heal: a fight or gather round re-derives the desired set from the live bank and swaps when something better
  appears. A fight set is memoized (`fightSetFor`); a gather or craft set is a cheap scan, computed fresh.
- A planner's fight item wears its step's set (`wear`, `queue.ts plannedSet`) instead of a fresh solve; a piece of it
  nowhere to be had falls back to the executor's own solve, one raw line a step. Its bag and artifacts are worn where
  they are to be had, the slot left as it is otherwise.

## Potions in a fight set
- The fight solve covers the utility slots from owned stock: restore and boost potions change the forecast, and the
  live gate sees the worn stacks (`currentFighter`).
- The objective is seconds, never HP remaining: a restore potion heals every turn under half HP, so an HP objective
  rewards a slow weapon that drags fights out, and resting to full makes every +HP piece read as extra rest (task
  010; the objective: `docs/arch/fight.md`).
- The executor prices a drunk potion with `xp.ts potionPriceOf` over the bank it is given — an ingredient the bank
  holds for 100 runs is free (`jobgear.ts fightSeconds`, `fightWinSeconds`).
- For a character the planner does not own, potions are brewed when the bank runs out: `consumables.ts
  brewablePotions` lists those it could make (its alchemy, every ingredient stocked or gatherable); `jobGear` solves
  again with them as `extraCandidates` and adopts that set only on a material gain — a win where there was none, p
  crossing `MIN_WIN`, or fewer seconds a kill. The solver's fills-a-slot tiebreak alone never sends anyone to brew.
- `provisionPotions` (`exec.ts`; from the fight item, `taskGear` and an offering's hunt, after the swap converges)
  then brews a batch sized by the forecast — the units a fight drinks × the item's fights left, at most `BREW_MAX` 45 —
  through `produceOnce`, and the next gear tick equips it.
- For a character the planner owns, none of this: its fight items carry `take` (the potions and food its step
  planned, `{}` when none). The solve counts only the planned potions, free (`jobGear(…, planned)`); nothing is brewed,
  cooked or gathered inside the item; a round never refills a utility slot from the bank; the next reset banks what is
  left. A take past a slot's stack rides in the bag (the reset withdraws it beside the worn stack; the item's `keep` holds it
  through a bank-off), and the fight item tops the slot up from the bag when it is under `SHORT_STACK` (`queue.ts topUp`, the
  party's way); the game refusing it, the slot rides as it is.
- An owned fight item whose planned potions or food are gone and whose fresh forecast is below the floor ends there
  (`ran dry …`: a completed item, sampled, never blocked); with only the food gone it rests.

## One verdict (`exec.ts fightSetFor`)
- For an owned character, whatever decides that a fight will be fought and the gate that admits it (`exec.ts
  fightRound`) judge the same set with the same stacks (task 023).
- `fightSetFor(name, ch, monster, take?)` is the one memo, per character and job: the set, the forecast of exactly that
  set (`simulate` of its codes, what the gate sees once it is worn), its p (`winRate`) and its expected seconds a win
  (`jobgear.ts fightWinSeconds`). It is solved again when the bank changes (by reference), the others' reservations or
  the level change, or a utility stack the set named is gone (not worn, not in the bag, none the bank may give).
- An owned character's fight outside a planned take — a train loop's hunt, an offering's, a task's — wears the best set
  of what it holds and the bank may give it (`ownedFightRec` on the bank less the running steps' reservations: `exec.ts
  freeQty`, the hook `setReservedOf` set from `stock.ts reserved` on the live World), never a brew set.
- That solve leaves out the party's potions (`stage.ts partyPotions`) and every stage's `party.raidPieces`
  (`docs/arch/planner/party.md`).
- Its swap's utility stacks are capped at what it wears and holds plus what the bank may give (`stackCaps`); nothing is
  brewed, cooked or gathered (`queue.ts ctxOf`: an owned offering's and task's fights eat what is in hand and rest).
- `queue.ts canBeat` for an owned character is that verdict: p at the floor and the monster not blocked for that set,
  so a train loop's recipe whose drop it is not admitted to is not picked.
- A character the planner does not own gets `jobGear`'s set with its brew escalation.
- Paths: a `pl:` fight step and an event trip wear their planned set (`plannedSet`) and their take; the offering's, the
  train loop's and the task's fights wear the verdict's set.

## Food for a character the planner does not own
- The fight, task-loop and offering items keep it fed (`food: false` on a fight item opts out): a hurt fighter with no
  food in hand first sources more (`provisionFood`: the bank's best stocked food, else cook the best recipe the stock can
  feed, else gather the raw materials and cook them, `consumables.ts foodPlan`); it eats where the deficit covers a unit
  in hand (`exec.ts healOnce`: every unit it takes in one `use`, of the food that heals the most in it,
  `plan/consumables.ts biteOf`), else fights on the HP in hand where the next fight allows it (`exec.ts fightsOn`,
  `docs/arch/fight.md`), else rests.
- Gathering for food happens only when it beats resting (`gatherPays`): the rest the run's heal saves (`restSeconds` at
  its 500-HP default, 5 HP/s) is at least 1.25 × its gather time; it passes from bass (fishing 30) up.
- A food that is another recipe's ingredient is never eaten or picked (`healingFoods`): an apple makes apple pie,
  coconut and lava fish make potions. An ingredient of a gear recipe is never cooked (`gearMaterial`: mushrooms make
  life rings, not soup).
- A batch is sized by the forecast's HP loss × the fights left (at most 50, `FOOD_HORIZON`) × 1.3, at most a third of
  the bag and what exists (`foodQuantity`), and at most `StepCtx.room` in a train loop's hunt.
- Nothing feasible: it rests. Food never pauses a queue.
- Carried food rides `keep` (`queue.ts keepOf`), and a cook's ingredients `foodKeep`, so bank-offs and resets do not
  stash them; the item task's deliverable is never eaten (`foodExclude`).
- For an owned character: a fight item with `take` eats what its reset took and rests when it is gone; an offering's
  and a task's fights eat what is in hand and rest; a train loop's hunt takes only the bank's food (`provisionFood`'s
  bank tier). Food for the owned characters is planned and cooked through the bank (`docs/arch/planner/food.md`).

## Artifacts, the bag, the rune
- Pinned artifacts (`PINNED_ARTIFACTS`: `novice_guide`, `lost_world_map`, the wisdom ones) — pinned only in a job whose XP the stage
  file still asks of the character (`stage.ts wisdomAsked`): a fight of a fighter under the cap, of a worker with the current
  stage's `lone` hours; a gather or a craft of a lane it holds (`roles.ts crafterOf`) under a stage's `crafts` or `gathering`, or
  under its `hands` level. No stages, or none naming such a level: everywhere. A party's member by the same rule as its fight alone
  (its search, a raid's splits and kits, an event's boss): where pinned, the ones it wears are fixed (`fightOptions(…, party)`; the
  farm's search moves every piece it holds, as before). There, once owned, every job set of a character that may wear
  one (`novice_guide` from level 10, `lost_world_map` from 20) includes it, and a worn copy is never removed — the differ drops its
  slot from management, even under a reset or `stripAllMap`.
- In every other job (`unpin`: `jobGear`'s, `artifactsFor`'s, the differ's `GearActionOpts.unpin`) they are artifacts as any: the
  three slots are the job's, a worn one worth nothing to it leaves at the job's reset, to the bank — only there (`queue.ts` gear
  item, `taskGear`; such a step's mid-job swap leaves every artifact as it is: `queue.ts midJob`). In a fight they are candidates as
  any: the guide's 25 HP is worn where the solve picks it, a piece of the set (`decide.ts wornAs` with the World), never by its
  prospecting alone (the kit adds no wisdom or combat artifact the verdict did not count: the star and the totem only as pieces). The executor asks through the hook `exec.ts setAskedOf` (`state/eventorders.ts`: `wisdomAsked` on the live
  World; an owned character only); the planner's solve and verdict through `reach.ts wornPinned`. Spare and unpinned copies are
  banked and kept. The Lost World Maps are bought by the merchant standing order (`docs/arch/sync.md`).
- `artifactsFor(ch, qty, kind)` fills the three artifact slots: the pinned ones first, then (a fight) the solve's combat
  artifacts, then wisdom, then prospecting — the `perfect_pearl` before the `altar_doll`, which does nothing in a fight;
  (a gather) drops, a 10% cooldown cut counted as 100 PP, the cut first on a tie; (a craft) wisdom and the cut. With `unpin`
  no pinned and no wisdom tier: a fight the combat ones then prospecting, a gather the cut and prospecting, a craft the cut.
- A worn artifact worth nothing to the job stays (no swap for nothing) — but a combat one (`jobgear.ts combatArtifact`: it moves a
  fight and is not pinned), which goes back to the bank for the next fight that asks it, and an unpinned wisdom one; a chosen
  code already worn keeps its slot, so a worn pinned artifact is never displaced.
- `bestBag`: the largest bag (`inventory_space`) the bank or the character holds that it may wear; a tie keeps the worn
  one.
- `jobGear`'s gather and craft sets and every executor fight set (`jobSetFromRecommendation`) use both.
- A worn healing rune stays on through every reset and every non-fight job (`PINNED_RUNE`); only a set that names
  another rune takes it off (`docs/arch/planner/money.md`).

## What a planner's kill step wears beside its set
- The combat artifacts a solve picked are pieces of its set (`decide.ts wornAs`: a lone fight's, a party member's, an event
  trip's), in the slots no worn pinned one the set holds; one the bank lacks at the reset is a missing piece of the set as any.
- A party member's share wears `decide.ts memberWear`: `wornAs` with the World and, where nothing is pinned, the kit's artifacts in
  the other slots (prospecting, else `""`: its reset banks a worn guide or map the party's solve left out) — every member's, the
  pulled ones' too; its reset has `unpin` (`exec.ts unpinned`), so the gate judges the plan's set.
- A kill step carries a bag and its other artifacts in its `wear` (`planner/wears.ts kitOf`, on its pool, added after the
  step's verdict: neither moves the fight), so the reservations share them.
- Who gets which (`decide.ts`'s pool hook, `wears.ts lacking`): a banked perfect pearl is out of a worker's pool while
  a fighter that is on lacks one; a banked backpack is out of a fighter's pool while a worker that is on wears none —
  with every worker in one, it goes to the first fighter whose kill step books it in its `wear` (worn at that step's
  reset); the others' pools leave the booked copy out (`stock.ts reserved`). The Nomadic Merchant's order buys one for
  each character that is on (`docs/arch/sync.md`).
- The New Year's Star (the Shattered Star's artifact, made by rule `star`: `docs/arch/planner/order.md`): a combat artifact
  with prospecting — a fight's solve takes it (beside the pinned two where they are pinned), a gather's set by its prospecting as
  the pearl, a craft's set none (it goes back to the bank, as any combat artifact). A banked one (`star.ts starOut`) is out of a
  worker's pool while a fighter that is on lacks one, and out of a worker that is none of the party's thirds (`party.third`, the
  raid's third) while one of them lacks one: the fighters first, then the thirds, then Third. So is any banked combat artifact
  (the Altar Totem, the Life Crystal: `decide.ts`'s pool hook) while it is short — fewer held than heroes on.
- The pearl (`wears.ts pearlBuy`, `state/planner.ts pearlCheck` on the five-minute tick): while the bank holds the
  archaeologist's 20 small pearls (less reservations) and a pearl is wanted (`pearlsWanted`: on, may wear one, wears
  or carries none, beyond the banked pearls; fighters first, then by name), the first it is wanted for gets the
  `merchant` interrupt [withdraw 20 small pearls, buy, deposit-all], one at a time; its next kill step's reset wears it.
- The forward model buys no pearl and no backpack (prospecting and bag space are not modelled). A party's other members
  keep their bag (shortcut).
- The planner's gather prices read the same gathering set: `reach.ts gatherCut` is the cut `jobGear`'s gathering set
  on the pool takes off (the tool and the doll); gear by need's tool test compares a tool with the held tool — the
  set's cut less the held tool's, plus the new one's (`docs/arch/planner/needs.md`).

## Elsewhere
- `gear.ts wallsOf`/`wallRoad` take an optional pool and end level (season 10's walls, `docs/arch/s10.md`); absent, the stage's
  pieces and the bundle's gate as before (`docs/arch/planner/needs.md`, the walls ahead).
- The Sim playground's 🏦 "Best in bank" button runs the same owned-pool solve as the gear reset, for a chosen monster.
- `src/plan/acquire.ts` holds only the `npcForSell` catalog lookup.
- Checks: `check-doll`, `check-food`, `check-wears`, `check-planner`; scenarios `train-hunt-verdict`,
  `offering-drained-stack`, `train-gear-loop`, `pearl-bought` (`docs/arch/checks.md`).
- `check-slots` — the three slots on the 12-30 snapshot (`world-2026-12-30-0000.json`, five totems banked): First's and Fifth's kill
  steps wear the star, the totem and a third, no wisdom one; Second's Magic Tree set the doll, the star and the pearl; First at 49
  and Fourth's woodcutting under its `hands` keep the pin; four totems — the fighters' and the thirds', Third's kill falls back; an
  `unpin` reset banks the guide and the map in one pass. Scenario `slots-capped`: fight → gather → fight, one unequip and one equip
  a reset, five moves. `check-party-slots` — a party's (the same snapshot): the Sun's plan and the Empress's the same whatever a
  member wears; E.2's three-slot column reached; a member's reset at the pull wears its step's three in one pass, the gate's verdict
  the plan's; First at 49 keeps the pinned two. Scenario `slots-raid`: lone fight → a raid's window → gather.
