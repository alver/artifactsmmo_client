# The planner: needs and supply

## The planner

- **The core's second round (task 009)**: roles are pinned in `DEFAULTS.roles` (they never follow levels; task 027:
  fighters and workers, "The roles" below); a combat level is priced by the character's own XP monster per level
  (`levelHoursEstimate(lane, L, world, ch)`), a far gate is walked to the first level with no XP source (the "wall") and
  gear is asked for there; a kill's level is solved (`winLevel`, ten levels at most). **Supply through the bank**
  (`supply.ts`): every craft/buy objective and gear piece has a bill of materials; a short code is a target —
  `src:<code>` (a gather or kill chunk, units are actions), `mat:<code>` (a craft from the bank, or a trade for an item
  currency) — compiled to `[reset, field item | craft | withdraw+buy, deposit-all]`, `Step.as` `"supply"`, scored by its
  parent's chain. **Gear by need** (`gear.ts`): a set of craftable pieces is made when `G + H1 ≤ 0.85 × H0` (task 037: a
  stage's listed piece when `G ≤ H0 − H1` — "The stage") for the XP road (judged on its next ten levels, per fighter),
  an open kill objective (task 011: the fleet's work — what is left less the others' running steps on it, `H0` the
  best-placed character's hours, ∞ only when nobody that is on wins it safely, at most one need per objective: the least
  `G + H1`, ties to the name; `gearNeeds(world, name)` with the deciding character), or a gathering lane — task 027c: a
  tool is needed when it pays for itself over all that is left of the lane (the road to its last open gate and its open
  gathering objectives), `G ≤ H0 − H1`, one need a lane for its one holder (`rolesOf` without the event lanes' extra
  gatherers), the lowest-level tool that improves on the one held and pays (Alex) — task 046 (A.1; Alex, 11-28: the
  simple tools that speed gathering, made first): of the tools that pay, the one that saves the most hours after its own
  cost, the largest `(H0 − H1) − G`, ties to the larger cut, then the code (a crafter's level road is in G: the gold
  pickaxe from the bank over a steel one short of coins; the steel one at weaponcrafting 25); a tool held is replaced by
  the same rule; no character-level gate (`canEquip` reads the item's skill condition) —, and it is a need of the
  weaponcrafter whatever its role (`decide.ts`: a worker's rule `tool` — task 046 (B) —, a fighter's forging), its
  holder hunting its kill materials itself where admitted — `scripts/check-tools.mts` (task 046: cases 7–10, the live
  World of 21:07 UTC on 11-28 `scripts/fixtures/world-2026-11-28-2107.json`); task 027d (Alex): such a tool ranks by its
  payback, `points × (H0 − H1) ÷ H0 ÷ G`, fit when G fits the calendar; `gear:<code>` is crafted by the role's holder, a
  short crafter gets `lvl:<lane>:<level>` with the piece's points; task 044 (A.2; Alex, 11-28: a satchel for all): **(e)
  a bag** — for each character that is on and wears or carries none, beyond the bags the bank holds (the first by name
  take those), the bag with the cheapest chain it may wear (the `satchel`: gearcrafting 5, 5 cowhide, 2 feathers, a
  jasper crystal of 8 tasks coins), one copy, key `bag:<name>`, no points; its parent `gear:satchel` and its leaves are
  `Candidate.bag`, taken in a worker's rule `fed` after the scored candidates, by key ("worker, a bag: …"), its coins in
  the one `src:tasks_coin` leaf beside the tools'; task 048 (A.4): **(f) a listed piece that needs an event's drop**
  (`gear.ts eventDrop`: its chain holds an event-only material — the demon's horns, the full moon's capes, the bandit
  camp's lizard skins) and that no other work asks, nobody that is on wears or carries and the bank holds none — one
  copy, for the first fighter it is a candidate of, key `lvl:combat:<gate>` (so the Stage card shows it asked), no
  points: like a bag, a worker's rule `fed` takes it after the scored ones, by its key (`Candidate.staged` with no
  score), and no fighter hunts for it; **a piece whose bill is short of an event's drop waits** (`pieceParent`'s
  `Parent.waits`): `rank()` opens no leaf of it (`supplyNeeds` on the other parents) — its other materials are not
  hunted, gathered or bought ahead of the drop — and the event's demand counts it; task 053 (Alex: a road that ends asks
  now for what opens it): **(g) the wall ahead** — with a stage's `pieces`, a fighter whose road ends below its gate for
  want of an XP source (`bundle.ts` `wall`) has the wall solved now, from where the road sees it (`gear.ts wallsOf`,
  memoised per World): the fighter as it will stand at the wall (`chAt` in the World: its own pool, solved as play will
  solve it there — not the fleet gear of a level above, whose Gold Platelegs a worker wears), every reachable non-boss
  monster at most two levels above the wall that pays XP there, every listed piece in reach as a candidate whatever its
  level (`Cands.wall`: 032b's ten-level window left out — the axe is 30, the fighters 41–42), the least set the floor
  admits (`leastSet`: the dearest new piece left out while the solve stays admitted, a piece it cannot lose kept, the
  cheapest set seen — 1,255 solve keys for both fighters, about 0.1 s a World when the solves are cached, 3 s cold; a
  wall the fighter's pool already opens — the set made, the road's capped solve leaving the banked axe out — asks
  nothing, "opens with what it holds", and the road walks on: `newPieces` tells a set held whole from a copy no recipe
  makes); that set is a need of the road now (key `lvl:combat:<gate>`, work "the wall at 45: the Goblin Guard opens with
  an Obsidian Battleaxe and a Gold Platelegs"), one for each fighter it stands before, H0 ∞, ranked by its payback as a
  tool with H0 ∞ — the bundle's points ÷ its G and the G of the walls before it — so ahead of a speed-up, whose hours
  hold the whole road; its materials open as any need's (the obsidian waits for the merchant by 049's rule and is on its
  order). **B**: counted as banked, the road is walked on at the better of the road as it is and each wall's monster
  with its set (its seconds at the wall, as `roadRate`'s; not the road re-solved: its capped solve leaves a banked axe
  out) to the next level where neither pays — the next wall, solved the same way, until the gate or a wall no listed set
  opens; the fighter's road line says them ("its road ends at 45 (…); the walls ahead, asked: 45: …; 46: the Goblin
  Wolfrider opens with …; then to the gate (159 h)", or "…: no listed set opens an XP source there"). **C, a fighter at
  its wall** (the first wall at its own level, its piece not made): in its own decision that wall's pieces do not wait
  for a merchant (`buys: false` on their parents), and their drops are its first fight after ⭐ first and the market
  (rule `wall`, "fighter, at its wall (45): …", also at 0 XP — the Imp for the axe's obsidian until the merchant sells
  it), then the order as before; the workers still wait for the merchant. On the live state of 11-30 10:08 a fighter at
  45 had no XP pick and took rule (5)'s free pass (Vermin Leather for a Gold Platelegs), and with its wall's set banked
  its pick is the Goblin Guard (86%, 0.61 XP/s). `scripts/check-wall.mts` (the World of 10:08 UTC on 11-30,
  `scripts/fixtures/world-2026-11-30-1008.json`), `alchemy-none-053.json` re-recorded (the fighters' obsidian hunt's why
  names Fifth's wall at 41). **Task 054 (the shield first)**: (A) **a wall's set by the hours it saves** — of every
  monster's admitted sets the drop pass visits (`leastSets`), the least G + H1 (H1 the road to the gate with it, its
  levels past the set's end at the pace before them; 046's rule for the tools — 053 took the least G); an event's drop
  is in G as its calendar (`billOf`'s `materialCal`: the Gold Shield's 4 horns 29 h); **gear work (a) on a walled road**
  is priced as the plan walks it (`wallRoad`: the World with the walls' pieces banked, each level's hours as `wallsOf`
  walks them, the walls' pieces in every solve) — before, H0 was ∞, the drop pass walked to the cheapest set and a
  speed-up whose walled levels went at the pace before them (027e) outscored the Goblin Wolfrider flip at 41–42; **a
  craft level the stage trains the craft to anyway is no piece's G** (`makeHours`: `stageCraft` ≥ the recipe's level —
  the Dreadful Shield's G 62 → 11 h; the wait is the training's rank, (B)); and a piece's merchant purchase is one a
  copy inside the piece budget (`Parent.copies`, `supply.ts buysOf`: two shields' 64 obsidian). (B) **the gating craft
  is the piece's need**: a worker's rule `gate`, right after the kitchen's `cook` (before `tool`, the food, the other
  trainings and gathering) — an asked piece (not bought) whose craft level the holder lacks and the stage trains to
  (`decide.ts gated`): the holder's covered batch of that training, else the training's leaves (`Candidate.gate`, any
  worker that can), else the holder's own train step; the why names every piece it gates ("worker, gearcrafting 31 → 35
  for the Ancient Jean: the wall at 45: the Goblin Guard (Fifth); …; the Dreadful Shield: the Goblin Wolfrider from 42
  (First): …"). (C, a worker's piece to a fighter: a reading only — report 054.) `scripts/check-shield.mts` (the World
  of 11:35 UTC on 11-30, `scripts/fixtures/world-2026-11-30-1135.json`); `alchemy-none-054.json` re-recorded (a why's
  wall set), `check-wall` case 1 the new wall at 45, `check-demon` A3/B1/C2 with Fifth's wall-44 set banked,
  `check-merchant` case 4 a roomy bank; pieces with gold / tasks-coin / raid materials are listed as rejected (task 013:
  an event-only material is priced by its calendar, not rejected — rejected only when nobody can ever be a member of its
  event; task 032b: a boss's drop is a material like any other, below; task 032c: a wearable on sale the fleet cannot
  make is a bought candidate instead, at most two a slot — "The second standing poll"). Task 032b: a piece more than ten
  levels below the character is a candidate only where its slot has none inside the ten levels and it beats the piece
  worn there (an empty slot takes none) — the slime shield (20) at combat 31, where no shield of 21–31 is in reach and
  an iron shield is worn. The pool a character plans gear with is the bank less the others' reserved `Step.wear`, plus
  its own.

## The roles

- **Needs**: gear by need's (a) combat road and (b) kill objectives, and the consumable needs' (a) and (b), are the
  fighters' only (`roles.ts fights`: a fighter or a character with no role) — a worker has no combat road. `reach.ts
  openOf` counts no fighter's worn set as the bank's (each fighter gets its own set; `check-planner`'s "two fighters,
  one piece" in its old reading).

- **The golden egg** (`turning_treasures_to_gold`): a `sell` target's input is its item's field source (`targets.ts`:
  the chicken, 1 in 1,000), so it is a parent of supply (`supply.ts objectiveParents`; its price the hunt, its fit the
  hunt plus one mean gap of the merchant's spawns, `saleWait`) and a fighter hunts until one egg is in the bank; the
  merchant standing order sells it. The hunt stops at `HUNT_STOP` 3 × the drop's actions a unit (3,000 kills, 95% sure;
  `huntStop`), counted in `PlannerState.hunted` → `World.hunted` (the runtime adds a step's kills at its end, the
  forward model its own). The forward model credits the sale one mean gap after a whole egg is in the bank (`forward.ts
  sales`); `waitingOf` says "a sale: its item is hunted" (kills of the stop), "a sale: the merchant", "a sale: the hunt
  stopped".
