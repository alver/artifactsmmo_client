# The planner: the stage

**The targets are data** (Alex, 11-27, with `docs/season-plan.md`): `stage.json` at the repo's root (written by the
planning chat; the service never writes it) holds the plan's stages — `name`, `fighters` (the level that ends it), and
optional `crafts`, `gathering` (levels), `pieces`, `achievements` (codes). The current stage is the first whose
`fighters` level some fighter (`roleOfCh` fighter) has not reached; the last stays (`plan/planner/stage.ts stageOf`). A
field a stage leaves out narrows nothing; **a World without `stages` (the made-up worlds, the fixtures) decides as
before** (`check-stage` case 7). The planner keeps deciding how; the stage narrows what is asked:

- **crafts** (A.1): a gear craft is trained to the stage's number and not past it — `train.ts craftTarget(world, lane)`
  is the number (0 for a gear craft the stage does not name: not trained), in the training parents, the worker's train
  step and its tier (3); `decide.ts levelCand` refuses any gear-craft level above it (a piece's, a chain's, a bundle's).
  A training parent still needs a score: with a stage's achievements the fighters' bundle may hold none, and then the
  craft rises in tier (3) only.

- **pieces** (A.2): `gear.ts candidatesOf` takes only a wearable on the list (made or bought, 032c); tools are not
  narrowed. A need for a piece off the list is gone at the next decision; what was gathered for it stays in the bank; a
  step in flight ends as it is. **Task 037 (Alex: six minutes of work is nothing — such things are to be made)**: with a
  stage's `pieces`, gear by need's works (a) and (b) take the tools' rule (c), a piece is needed when it pays for
  itself, `G ≤ H0 − H1` (`gear.ts ratioOf`: G + H1 ≤ 1 × H0); `NEED_RATIO` 0.85 stays for a World with no stage, a stage
  with no list, and consumables. A work it serves is still needed: under stage 1 neither fighter has (a) (no listed
  achievement behind a combat gate, no combat bundle), so the slime shield is asked only by (b), The Reaper's kills left
  — on 11-27 20:09 UTC 116, which save 3.9 min against its 5.8 min chain.

- **achievements** (A.3): `targets.ts` makes an objective only of a listed achievement (the others are `unhandled`, "not
  in the stage"), so only a listed kill's monster joins the pick's bonus, and bundles, events' demand and tools' lane
  roads read the list; every achievement still completes and is claimed; the tidy reads them all (`targetsOf(world,
  true)`).

- **gathering** (A.4): nothing is built — a worker's free hours already go to its own lane's best node (each holds one
  gathering lane; the fallback's `pickNode`, and a listed gathering objective is that node: `check-stage` case 6); a
  3-day road from the live state of 11-27 18:55 with a `stage` rule for it reached fishing 27, mining 37, woodcutting
  37, without it 29, 38, 38 at the same points (report 036). The levels are on the card only. **But alchemy (task
  043)**: named, it is a lane with a holder, brewed in bulk to its number and not past it ("Alchemy, a lane" under "The
  roles").

- **Where it is read**: `server/main.ts` reads the file once the catalog is loaded and again on every change
  (`watchFile`, 2 s), no restart; `state/stage.ts setStageText` parses it — a file that does not parse keeps the last
  good one, an unknown code (or one that cannot be what its field asks) is left out, both named — and `planner.ts
  worldOf` puts `stages` into the World, so the next decision uses it; the outlook's child and the forward model keep it
  (a road moves from stage to stage as its fighters level), and a new file reruns the outlook like a config change.
  **Task 041: two more top-level fields**, read with the stages (`parseStages`; a code the catalog does not know, one no
  merchant buys for gold, one not made of one material left out and named as an unknown piece is): `sell` (code → the
  count the bank keeps: the merchants' order, `state/stage.ts sellNow` → `eventorders.ts`) and `cut` (the products cut
  from the bank's stones: `World.cut` in the runtime's World only — "The bank"); task 045: and `noCookAhead` (task 049:
  cooked foods the cook ahead does not make — a code no cooking recipe makes left out: `World.noCookAhead`, the forward
  model keeps it), and `potions` (the potions the fleet will use — a code that is no potion left out: `World.potions`,
  `stage.ts usedPotions`; a file with none: 043's nine, `USED` — the alchemy lane's preference, and its fight potions
  the party's, "A party"). **The Stage card** (Roadmap, under Season; `stageView`, synced) and the status's `stage` are
  one object built at every status: the fighters against the stage's end, each named craft and gathering skill (holder,
  level against the number), each piece (worn, in the bank, asked and what it waits for — from the outlook's needs),
  each listed achievement's progress; a `stage` journal record when the current stage changes (the first after a boot
  names the one in force).

- **B (033b's leftovers, with or without a stage)**: `train.ts supplierSec` prices a training's kill at a worker that is
  on and admitted (a fighter with `TRAIN_HUNT`); none: no fleet price — `billOf` takes the drop's fair ask inside the
  purse (`marketQuote`), else the recipe is no candidate and the picker takes its next. The market's rule 2 (`market.ts
  ownHours`) prices a kill of the own chain only where someone of ours hunts it — a worker or a roleless character
  admitted, a fighter admitted that gets combat XP from it (035) and, for a training's need alone, only with
  `TRAIN_HUNT` (033b); else ∞: "no source of ours". A World whose characters hold no role prices as before.
