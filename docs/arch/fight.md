# The fight: round, solve, simulator

## The fight round

**The verdict is a win rate, and a loss has its price.** One answer for every fight this fleet decides, planner and
executor:

- **p** (`src/sim/monte.ts winRate`): the share of wins over `WIN_N` 400 rolled fights (crits rolled) of the set, seeded
  by what the fight is (`fightKey`: the monster, the fighter's combat stats, its effects sorted), so the same fight
  gives the same p in every process — the planner's solve (the set folded on the base stats; `bis.ts` rolls the answer)
  and the executor's gate (`exec.ts gateP`: the character as the API gives it) read one number. Standard error at 0.75:
  2.2 points. Inside a solve a set gets a coarse p (`SEARCH_N` 64 in batches of 16, stopped once the floor is 2.5
  standard errors away); a set whose pessimistic pass wins has p 1 without rolling (`bis.ts winP`) — the pessimistic
  pass decides nothing else.

- **Admitted** (`reach.ts admits`, `admitted` — the old `wins`/`safeWin`): p ≥ `config.risk.minWin` (Alex: **0.75**; the
  Roadmap's Priorities knob, 50–99%), no timeout, the way back's fares paid (`strands`), no fight block (`braked`).
  Every path reads it: the XP pick, kill objectives, `src:` kills, gear's drop sources, event members, `winLevel`, the
  bundles' win gates; the executor's gate at the same floor (`planner.ts` → `exec.ts setMinWin`), `canBeat` for an
  offering, a train loop's hunt, a task.

- **The price chooses** (`bis.ts lossSeconds`, `winSeconds`; `reach.ts winSecOf` — `fightSecOf` is it): a kill costs (p
  × a won attempt + (1 − p) × a lost one) ÷ p × `KILL_LOG`; a lost attempt = the fight, the potions it drank, **the way
  back** from where a beaten character wakes — **(0, 0) on the overworld with 1 HP, whatever layer it fought on, nothing
  else lost** (every loss of 11-19 to 11-22 in the log; `reach.ts WAKE`, `wayBack`: the route, its fares at
  `goldPerHour`, its keys) — and the rest from 1 HP. The solver ranks admitted sets by it (`bis.ts` objective), every "N
  h" of a why and every XP or drop rate follows it. A kill step carries `Step.fight` (p, the seconds a win, the way
  back's fares — of the set it wears, its take's potions (no take — consumables free or 0 —: the solve's) and the worn
  pinned artifacts: the Novice Guide's 25 HP decides initiative ties; `check-planner` invariant 3 holds it at the floor)
  and its why ends "wins 96% of fights, 151 s a win". The forward model throws no dice: the expected seconds, potions
  and food a WIN (`consumables.ts perWin`, `foodPerWin`) and the fares its expected losses ask (`forward.ts advance`).

- **In the executor a loss is an outcome** (`exec.ts fightRound`): the gate (p at the floor) before the walk; a lost
  fight writes a `loss` record and the item goes on — heal at (0, 0), walk back, fight; a fighter under a quarter of its
  HP heals before any gear swap (`recoverFirst`: the game's 483 "not enough HP to unequip" at 1 HP). **The brake is play
  against the forecast** (`braking`): at least 3 losses and that many or more in that many fights a chance below 5% at
  the forecast's mean p (the binomial tail) — the item ends and the monster is blocked for that character,
  `kill:<monster>@<name>`, 24 h or until its level or its set's combat pieces (`bis.ts fightSig`) change, why "forecast
  75%, won 0 of 3" (`planner.ts setFightBlocks`; the core: `reach.ts braked`; `canBeat`: `exec.ts fightBlocked`). **Task
  052 (Alex, 11-23: do not over-insure): the brake looks at the floor** — it blocks only while play is not credibly
  above it too: that few losses or fewer in that many fights is not a chance below 5% at the floor's loss rate, 1 −
  `minWin` (`exec.ts aboveFloor`; 49 of 52 → no block — Fifth's Cursed Tree of 11-30, one step in eight at its 98.6% —;
  1 of 4, 2 of 6, 48 of 76 → block); against the forecast but above the floor the step goes on and one `miss` record an
  item keeps the tally (`missesForecast`); at boot a stored brake block the rule would not write now ("forecast N%, won
  W of F") is dropped, a raw line (`planner.ts dropFloorBrakes`). A gate refusal (not "ran dry") writes the same block
  with the gate's why; the old strikes ("not a safe win", three times running) and "lost 2 fights in a row" are gone. A
  fight step's `end` record carries `fight`: fights, wins, losses, p, pWon, sec, secWon.

- **Who strikes first**: the player's initiative is the API's (`sim/stats.ts currentStats`; a Character without the
  field starts at `BASE_INITIATIVE` 100 + its items; the solve's base is 100); a tie goes to the higher HP, then to a
  coin (the rolled pass) or the player (the expected one) — `docs/audit/domain-rules.md` 1.1's reading of the documents.

- **A potion costs its chain** (`consumables.ts consPrice`, `makeChain`: the ingredients' field seconds and the craft,
  `xp.ts potionSec`, ∞ when nobody that is on may make it — a static price: the World's bill moved every solve key, six
  times the solves) **whether the pool holds it or not**: a set drinks one only where it lowers the expected seconds a
  win or lifts p over the floor. What the bank holds stays (not sold, not recycled) — task 031 (`POTIONS` off): it is
  drunk at this price until it is gone, and nothing makes more. **Food**: task 027g (B.3, Alex: whoever fights eats) — a
  food the pool holds (a whole unit) costs nothing to eat, its chain prices making more only; a fight eats the pool's
  food that heals its loss fastest where that beats resting in its own seconds (`consPrice.food(lost, maxHp)`: one `use`
  against the rest it saves), and the bank holds it — whatever the step is for. (Task 025 priced a held food at its
  chain: none was eaten before cooked salmon.) A need never holds stock back from its own fight (`reservable`'s
  monster). Task 031 (`KITCHEN`, on since 031b): the kitchen cooks the bank's raw food while a fighter rests (the
  consumables paragraph, "the stock first") and levels its fishing and cooking to the next food tier. Task 038: a kill
  step's food is the one that leaves it the least rest out of its share of the bank (split by the fights' burns), and a
  kill is priced fed as far as that share goes and resting past it ("The fighters fight fed").

## The planner

- **The solve cache is exact (task 020, `reach.ts`)**: a solve is keyed on everything `bestInSlot` reads (`solveKey`:
  the monster, the base stats, the candidates per slot after the caps — `bis.ts bisPools` —, the copies of a ring, each
  potion candidate's price, the extras — task 021: the ladder's narrower candidates keep them —; no worn codes: task
  021, the planner's solves do not read what is worn, `worn: false` in `fightOptions`, `planRec`, `potionRec`) and the
  table serves only an equal key (`MEMO_CAP` 100,000 keys); an ask is kept per World and character object (`asked`); the
  uncapped candidates once per pool, character object and extras (`uncappedOf`, task 021); inside a solve a set is
  scored once (`bis.ts makeEvaluator`), and a set's two fights are kept across solves (the fight table, below); the old
  reuse rules (a subset pool, a potion gained or lost, `fightRec` and `planRec` sharing one answer per pool, the
  bisection's hint) are gone. So the same World gives the same road whatever was solved before, in any process —
  `check-road` (two runs in one process), `check-planner` (the caches off — `setCaches(false)` — against on) prove it.
  The memos that outlive a World are keyed on what they read: the gathering cut, `nearestSpot` and the toll
  (`reach.ts`), `supply.ts gateRoad` (a crafting lane's road for good, a gathering lane's per World). The forward model
  wears sets, banks drops and crafts, and makes gear. `config.risk` (task 025: `{ minWin }`, the floor of a fight's
  rolled win rate, 0.75; the replay's row D 0.5; a knob on the Roadmap's Priorities card). The core never imports
  `state/`.

## The fight solve

`src/plan/bis.ts bestInSlot` searches the candidates `bisPools` gives (the owned or craftable pieces the character may
equip; per slot the pinned extras, then the best by a heuristic against the monster up to the caps — the planner's 3/3
for `planRec`/`potionRec` and 6/6 for `fightRec`, the executor's 12/10). The objective (the header of `bis.ts`; task
025: feasible, admitted — p at the floor —, the expected seconds a win, then the tiebreak; below the floor by p); a set
that loses still ranks by turns survived. **The search**: per weapon option (unarmed, the candidates, the worn one) a
climb from empty slots with the weapon fixed — passes of one slot at a time, then the ring pair, the artifacts and the
utility pair each chosen whole among their fillings, until a pass changes nothing; three seeded random starts (the same
candidates give the same starts) climbed with the weapon free; on the caps' ladder (3/3 ⊂ 6/6 ⊂ 12/10) the answer of the
step below — its candidates are the wider ones' top by the same order — as one more start (`LADDER`, `capPools`); the
best end climbed again with the weapon free. **What it guarantees**, proven by `scripts/check-solve.mts` (in the plain
gate, about 15 s): every answer is a **fixpoint** (no change of one slot, the weapon too, or of one group improves it),
the caps are **nested** (6/6 never scores below 3/3, 12/10 never below 6/6 — 1,740 solves of the snapshots of 11-20 and
11-21), and on a **sample of 45 fights** (the wall World of report 021, the replay rows' highwayman, Third's ogre and
bandit lizard of 11-22, the vampires of 11-20) the answer has the tier of the best set known (found once by a far dearer
search; the check keeps the tiers). **What it costs**: a set's two fights (the expected one, the pessimistic one) are
kept across solves — they read neither the price nor what is worn — as numbers in a table per monster and base stats
(`makeEvaluator`, `FIGHTS_CAP` 500,000 rows of about 100 bytes, dropped whole at the cap); the candidates before the
caps are built once per pool and character (`ownedPools`, `reach.ts uncappedOf`). The price: a solve is about 1.6 times
the old one's (6/6 median 7.3 ms against 4.6 ms, no fight table); what the run pays is in report 021. **The planner's
solves do not read what is worn** (`worn: false` from `reach.ts`: no `keep` tiebreak, no worn weapon option), so one
pool gives one answer whatever is worn — but for the worn pinned artifacts (task 027g, C: `fightOptions` passes them as
`BisOptions.fixed`, the first artifact slots of every set, in the solve key; play never takes one off, so the step's
verdict is the solve's — the Sandwarden of report 027e, 76% solved without the Novice Guide, 47% with it); the
executor's solves (`jobgear.ts`) keep the term (no swap for an equal piece at the bank).

## The fight simulator's effects

`src/sim/combat.ts` (`simulate`) models every solo-relevant combat effect (task 027: **restore potions** one entry each
in slot order — the second fires only while HP is still under half after the first — and a worn stack with a quantity
stops when it is spent: `EffectEntry.qty`, set by `stats.ts currentFighter` for a stack shorter than 50, a side's turns
in a fight, so the executor's gate sees a short stack; the planner's solves pass none; `fightKey` carries it);
`src/sim/effects.ts` (`MODELED`) is the audit list and records the reading taken for each one the docs leave ambiguous
(2026-11-17: antipoison, corrupted, protective bubble, sun shield, greed, frenzy, enchanted mirror, void drain — plus
poison/burn now land at the start of the BEARER's first turn; task 051: `barrier` is set back to its value at the start
of the bearer's 5th, 10th, 15th… own turn — the King Slime's turn log of 11-11 — where it was added at the 6th, 11th…:
the Goblin Guard's forecast fell from 74% to 63% on the night of 11-29/30's sets, play 48 of 76;
`docs/strategy/051/tools/forecast.mts` puts the journal's fight steps to the simulator). Only `christmas_magic` (no item
or monster carries it) is unmodeled; ally-only effects are `SOLO_NOOP` (task 042: `shell` is modeled — in a boss fight
—, `healing_aura` and `splash_restore` are played in a party's fight, `simulateParty`; "A party"). Hits are cached per
side and recomputed only when an effect changes them (`dynamic`), and the turn mechanics are module-level functions (no
per-call closures): ~2 µs per fight, half the pre-2026-11-17 cost — keep it that way, BIS searches and the atlas call it
hundreds of thousands of times. Plain fights compute exactly as before. The fight-log check (`sim/validate.ts`) is the
arbiter of those readings; `scripts/check-effects.mts` pins each mechanic on synthetic fights.
