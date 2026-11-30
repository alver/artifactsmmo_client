# The gear model

Gear is **never crafted or acquired for a character** — the bank is the single source of truth. Read
`src/plan/jobgear.ts` (planner + stateless differ) with `gearSwapStep` in `src/state/exec.ts`.

- **A gear-managed job starts with a full bank reset**: go to the bank, deposit EVERYTHING (whole inventory, all pocket
  gold, every worn slot incl. utility potion stacks), then withdraw + equip the best set **available in the bank at that
  moment** (`jobGear`: fights via the bank-only BIS solver, gather/craft via prospecting/wisdom/tool argmax, plus a
  non-tool cooldown cut like `altar_doll` — `scripts/check-doll.mts`). Implemented as the `reset` mode of
  `nextGearAction`; the queue's `gear` item carries `reset: true`.

- **Fight sets include utility potions**: the BIS search covers the utility slots from owned stock (restore/boost
  potions change the forecast honestly — the live gate sees worn stacks via `currentFighter`). The differ equips whole
  stacks (game cap 100) and re-fills a slot from the bank when it drains empty; non-fight desired maps leave utility
  slots unmanaged, and a reset merges `RESET_UTILITY_STRIP` as an **underlay** so a fight set's potion picks survive
  while other jobs strip them.

- **Potions get brewed when the bank runs out**: `brewablePotions` (consumables.ts) lists potions the character could
  produce (alchemy skill + every ingredient stocked or gatherable); jobGear runs a second BIS solve with them as
  `extraCandidates` and adopts the set **only on a material forecast gain** (win-flip / safe-flip / fewer seconds per
  kill) — the solver's fills-a-slot tiebreak alone must never send anyone on a brew expedition. The BIS objective
  (`bis.ts`, `killSeconds`) is **seconds per kill** — fight cooldown (2 s/turn) + rest back from the HP missing at the
  fight's end (1 s per 1% of max HP, the docs and the log — task 012; it was 5 HP/s) + every potion the fight drinks
  (`FightForecast.used`: a restore potion one a proc, any other one a fight) at what making another takes (`potionSec`,
  `src/plan/xp.ts`; task 010) — an ingredient the stock holds for 100 runs of the recipe free (`potionPriceOf`, task
  012: the executor's solves pass the bank they are given, the planner `available`) — never HP remaining: a restore
  potion heals every turn under half health, so an HP objective rewarded a slow weapon that dragged fights out
  (2026-11-07: fire staff over iron sword vs cow; a longer fight now drinks more potions), and rest-to-full alone let
  the potion pin end-of-fight HP at half of max, so every +HP armor read as extra rest and the solver stripped body
  armor (2026-11-08; armor now saves procs). `scripts/check-planner.mts` keeps both traps. `provisionPotions` (exec.ts,
  called from the fight item and taskGear after the swap converges) then brews a batch sized by the forecast — the units
  a fight drinks × the item's fights left, at most `BREW_MAX` (45) — via the shared `produceOnce` machinery, and the
  next gear tick equips it. **Task 014: none of this for a character the planner owns** — its fight items carry `take`
  (the potions and food its step planned, `{}` when none) and the item tells the path apart: the solve counts as potions
  only the planned ones, free (`jobGear(…, planned)`), nothing is brewed, cooked or gathered inside the item, the step's
  reset puts exactly the planned quantity into the utility slots (`nextGearAction` opts `utility`: a worn stack of the
  same potion is topped up or trimmed, the top-up kept out of the reset's stash) and the planned food into the bag (the
  gear item of a `pl:` step reads the `take` of the fight item right behind it), a round never refills a utility slot
  from the bank, the next reset banks what is left, and an item whose potions or food are gone and whose fresh forecast
  is no win ends there (`ran dry …`, a completed item: sampled, never blocked); with the food gone it rests. The
  executor's choice for characters the planner does not own is today's.

- **One verdict (task 023, settled point 2)**: for an owned character whatever decides that a fight will be fought and
  the gate that admits it (`exec.ts fightRound`) judge the same set with the same stacks. `exec.ts fightSetFor(name, ch,
  monster, take?)` is the one memo (per character and job; keyed on the bank array, the others' reservations, the level
  — and re-solved when a utility stack the set named is gone: not worn, not in the bag, none the bank may give; settled
  point 2 (a)): the set and the forecast of exactly that set (`simulate` of its codes, what the gate sees once it is
  worn) and its seconds a kill (`jobgear.ts fightSeconds`). An owned character's fight outside a planned take — a train
  loop's hunt, an offering's, a task's — gets the best set of what it holds and the bank may give it (`ownedFightRec` on
  the bank less the running steps' reservations: `exec.ts freeQty`, the hook `setReservedOf` set in `eventorders.ts`
  from `stock.ts reserved` on the live World), never `jobGear`'s brew set; the swap's utility stacks are capped at what
  it wears and holds plus what the bank may give (`stackCaps`); nothing is brewed (`provisionPotions` only for a
  character the planner does not own) and nothing cooked or gathered (`ctxOf`: an owned offering's and task's fights eat
  what is in hand and rest). `queue.ts canBeat` for an owned character is that verdict's `win`, so a train loop's recipe
  whose drop it cannot win that way is not picked. Paths: a `pl:` fight step and an event trip wear their planned set
  (`plannedSet`) and their take; the offering's, the train loop's and the task's fights the verdict's set; `prepare` is
  refused for an owned character. Scenarios `train-hunt-verdict` (the train loop's hunt with a brewable potion nobody
  holds), `offering-drained-stack`.

- Mid-job bank trips (inventory full) deposit loot + gold but keep worn gear — and (task 027f) the gear a swap has just
  withdrawn to wear and not worn yet (`exec.ts toWear`, cleared when the swap converges): `bankOff` and the train item's
  and the task loop's own full-bag tests (`otherCargo`) leave it in the bag, so the next tick equips it — Fourth's train
  loop of 11-23 → 11-25 banked and withdrew its hunt's set 3,379 times; scenario `train-gear-loop`
  (`depositAll`/`bankOff`); a code the bank has no slot for stays in the bag (task 015: `loopkit.ts deposit`, the
  planner's section). **A gear swap is not a bank-off** (2026-11-18; it used to sweep the whole bag whenever it stood on
  a bank tile, so anything a sourcing path had just withdrawn and its `keep` list did not name went straight back — raw
  beef, the tasks coin, a helper's ore for 7 hours). Outside a reset, `nextGearAction` deposits only junk gear
  (replaced, or wanted by no slot — at the bank, never a trip of its own) and, on the bank tile, exactly the room the
  swap itself needs (`roomOf`: a strip, a withdrawal or a bag change that would not fit; never `keep`, never an unmet
  want). Loot leaves the bag through `bankOff` when the bag is full, and through resets. The harness fails any scenario
  with a **bounce** (a withdraw of a code, then a deposit of it with only moves between).

- **Per-iteration self-heal**: fight/gather rounds re-derive the desired set from the live bank signal (memoized per
  bank reference — free until a bank echo changes it) and swap when something better appears.

- **Between-fight food is self-provisioned** (fight / task-loop items, `food: false` on a fight item opts out): a hurt
  fighter eats the best food in hand (`healOnce`), and when the hand runs dry `provisionFood` (exec.ts, plan side in
  `src/plan/consumables.ts`) sources more — withdraw the best stocked bank food, else **cook** the best recipe the stock
  can feed, else **gather** the raw materials in the field and cook them — only when that beats resting (`gatherPays`:
  the run's heal ≥ 1.25× the rest its gather time buys; rest is 5 HP/s here (`restSeconds` at its 500-HP default — task
  012 left `gatherPays` on it), a gather ~30 s, so gudgeon/shrimp/trout lose and fishing for food starts at bass); a
  food that is another recipe's ingredient (apple → apple pie, coconut/lava fish → potions) is never eaten or picked
  (`healingFoods`), and an ingredient that feeds a gear recipe is never cooked (`gearMaterial`: mushroom → life ring /
  mushmush gear, so no mushroom soup — fighters ate a hive order's mushrooms); `scripts/check-food.mts` asserts this
  offline; batch sized by the fight forecast's expected HP loss (capped at ⅓ bag). Infeasible ⇒ falls back to rest —
  food never pauses a queue. Carried food + its ingredients ride the `keep` list so bank-offs and gear resets don't
  stash them; the task deliverable is never eaten. **Task 014: a planner's fight item (`take`) does not provision**
  (`fed` false in `ctxOf`): it eats what its reset took (`healOnce`) and rests when that is gone — food for the owned
  characters is planned and cooked through the bank (the planner section); `gatherPays` and its 5 HP/s stay for the
  others' path.

- **Pinned artifacts** (`PINNED_ARTIFACTS` in jobgear.ts: `novice_guide`, `lost_world_map` — wisdom +100, bought by the
  Nomadic Merchant standing order): once owned, every job set of a character that meets its conditions (novice_guide:
  level ≥ 10, lost_world_map: ≥ 20) includes one, and a worn copy is NEVER removed — the differ drops its slot from
  management entirely (even under a reset/stripAll), so it survives all swaps. Spare copies still deposit. Also:
  artifacts must be DISTINCT (game rule, 485 "already equipped") — `artifactsFor` and the differ both dedupe artifact
  codes.

- **The artifacts by the step, the bag in every set (task 044; `docs/season-plan.md` 8, package 7)**: `jobgear.ts
  artifactsFor(ch, qty, kind)` fills the three artifact slots — the pinned ones first, then (a fight) the solve's combat
  artifacts, then wisdom, then prospecting: the `perfect_pearl` before the `altar_doll`, which does nothing in a fight;
  (a gather) drops with a 10% cooldown cut as 100 PP, the cut first on a tie — the doll; (a craft) wisdom and the cut —
  the doll; a worn artifact worth nothing to the job stays (no swap for nothing); a chosen code worn keeps its slot (it
  replaced the pin overlay, which could write `novice_guide` into two slots). `jobGear`'s gather/craft sets and every
  executor fight set (`jobSetFromRecommendation`; an owned character's own solve on the bank less the others'
  reservations) use it, with `bestBag` — the largest bag the bank or the character holds. **A planner's kill step**
  carries both in its `wear` (`planner/wears.ts kitOf`, on its pool, added after the step's verdict: neither moves a
  fight), so the reservations share them; `queue.ts plannedSet` wears a bag or artifact of `wear` where it is to be had
  and leaves the slot as it is otherwise (never the set given up). **Who gets which** (`decide.ts`'s pool hook,
  `wears.ts lacking`): a banked pearl is out of a worker's pool while a fighter that is on lacks one ("a fighter gets
  the first pearl, then the workers' kill steps"), a banked backpack out of a fighter's while a worker that is on wears
  none. **The pearl** (B.1, `wears.ts pearlBuy`, `state/planner.ts pearlCheck` on the five-minute tick): while the bank
  holds the archaeologist's 20 small pearls (less reservations) and a pearl is wanted for a character that is on
  (`pearlsWanted`: may wear one, wears or carries none, beyond the banked pearls; fighters first, then by name), the
  `merchant` interrupt of the first it is wanted for — [withdraw 20 small pearls, buy at (6, 13), deposit-all], as a
  `mat:` trade's items — one at a time; its next kill step's reset wears it. The forward model buys no pearl and no
  backpack (prospecting and bag space are not modelled). The party's other members keep their artifacts and bag
  (shortcut). **The doll in the planner's gather prices**: the pin overlay had dropped the doll from every gather set
  where `novice_guide` was worn before it (the fleet's layout), so `reach.ts gatherCut` and every gather price left its
  10% out while play wore it; now counted — gear by need's tool test (c) compares a tool with the held tool (the set's
  cut less the held tool's, plus the new one's), not with the whole set's cut. `scripts/check-wears.mts`, scenario
  `pearl-bought`; the mechanism checks give every character a satchel (the bag need is `check-wears`'), `whys-044.json`
  and `alchemy-none-044.json` recorded on this tree (038's and 042's but for the bags and the doll's cut).

- **The Sim playground's 🏦 "Best in bank"** button runs the same owned-pool BIS solve the gear reset runs, for a chosen
  monster. (The Fleet gear coverage view, `src/plan/coverage.ts`, was deleted in task 018: the planner's gear by need is
  the one answer to "what does the fleet lack".)

- `src/plan/acquire.ts` is now only the `npcForSell` catalog lookup (the full acquisition resolver went with the planner
  layer).
