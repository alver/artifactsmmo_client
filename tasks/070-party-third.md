# 070 — The party plays: a worker as its third, its runes bought

Read first: `tasks/068-party-today.report.md` (A, B, E), `tasks/069-raid.report.md` (C: the same trio at the raid),
`docs/arch/planner/party.md`, `tasks/042-party-kit.report.md` (B, left), `tasks/039c-party-step.report.md`,
`docs/arch/planner/stage.md`, `docs/arch/planner/order.md` (a fighter's `party`, the worker's order),
`docs/arch/planner/money.md` (rule 4, the merchants), `src/plan/planner/consumables.ts` (`runePays`).

## Why
068: with two Healing Aura Runes First, Fifth and Fourth take the lich at 97% and the goblin priestess at 97% for
11.7–14.2k XP an hour each. Since then (the status of 12-02 08:44 UTC): the fighters are 46 and 45 and make 4.3–5.0k
an hour alone at the Goblin Wolfrider, about two days from the cap; Fourth is 31; and the wolfriders have dropped
the priestess's keys — **35 hideout keys held** (068 counted 2), 308 tomb keys. The bank holds 38.0k gold (the
expansion was bought on 12-01; the next, 224,000, is over the cap) and no aura rune.
What the party is for now: `lich_please` and `take_her_down` (+2 points each, the first kills); the priestess while
the keys last, which carries Fourth — a worker's combat no lane levels; and it is the raid's party (069: the same
trio, 94% with one aura rune; task 071 builds on this one).
Two things are missing: `partyChoice` takes fighters only, and the engine buys only the healing rune.

## Where this starts
The top of `origin/rework` (069's `92d0623` or later) — name it. The working tree may hold the planning chat's files
(`docs/state.md`, `docs/decisions.md`, `docs/parked.md`, `docs/season-plan.md`, `stage.json`,
`tasks/071-raid-step.md`, this file).

## A. A worker as the party's third
- `stage.json`, a stage: `"party": { "third": "<name>" }` — a worker that joins the fighters' party while that stage
  is in force. `stage.ts` reads it as it reads the other fields (a name that is no on worker of the fleet is
  reported and ignored; a key of `party` it does not know is reported and ignored); absent, the party is the
  fighters, as now.
- It stays a worker: its role, its lanes, the stage's numbers. `stageOf`, the fighters' count and a fighter's road
  do not count it. In `partyChoice`, `partyPlan`, the verdict, the gate and the runner it is a member like any other.
- It takes the party's step where a fighter member does. The party plays as now — a listed boss achievement's first
  kill, then while the boss is the fighters' pick; the third's own pick is not asked. Its running step ends at the
  boundary a fighter member's would; after the party's step its order is the worker's again.
- The party's XP by its average level counts it; the forward model plays the same party.
- Any on worker may be named; nothing guards the cook. The planning chat names Fourth.

## B. The party's runes are bought
- Where the party passes the floor only with a rune the fleet does not hold (068: two Healing Aura Runes, 25,000
  each at the Rune Vendor), the member that wears it buys it there, as `runePays` buys a healing rune. The bank's
  gold after the floor and a due expansion must cover it; else the party waits and its why says for what ("2
  Healing Aura Rune: 50,000 gold; the bank frees 17,972").
- **While a party's rune is wanted its gold is kept aside**, as a due expansion's is (the market's rule 4): the
  exchange's and the merchants' purchases do not spend it. One rune is bought as soon as its gold is there, the
  second after it.
- Only a rune the passing plan wears; no tool and no bag here.

## Rules
- `stage.json` is the planning chat's: this task does not edit it; the proofs use a scratch copy.
- The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in place;
  `ammo:v1:token` never printed, logged or copied further). No request to the game.
- If A needs a new step kind, a new interrupt class or a second role for a character, say so and stop on A; B goes
  on.

## The proof
1. Checks, red on the start's commit before the change (show it), on a fixture of the live World with a scratch
   stage (stage 4 lists `lich_please` and `take_her_down`; `party.third` Fourth):
   - the party is First, Fifth and Fourth; with no aura rune held and the gold free: the runes' buy steps, then the
     party's step; with the gold short: the party waits and says so, and a training's purchase on the exchange is
     not made meanwhile (a `wanted` line); with the runes held: the party's step at once;
   - Fourth's step after the party's is a worker's; the stage in force is 4 with Fourth at combat 31; with no
     `party.third` every recorded plan is as before;
   - a boss that is not listed: no party; the priestess with 2 hideout keys held: the party waits for the third
     key and says so; with 35: an entry.
2. The live plan lines from a zero-call scratch service on the live World with the scratch stage: each member's
   next steps, the plan (sets, runes, the potions from the bank), the keys an entry, the XP an hour in the why —
   for the lich's first kill, the priestess's first kill, and the priestess after it.
3. The 6-day road with the scratch stage against without: each fighter's 47 to 50; Fourth's combat and mining; the
   party's hours and wins, the keys spent.
4. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/planner/party.md`,
   `docs/arch/planner/stage.md`, `docs/arch/planner/order.md`, `docs/arch/planner/money.md`, `docs/arch/checks.md`;
   `check-docs` green.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they differ
   from `HEAD`), then `070: a worker as the party's third, its runes bought` (this task with it).

## Report
`tasks/070-party-third.report.md`, **at most 50 lines**: Summary (A and B as built, or where it stopped; the checks
red and green; the road's dates; the gate's line; **restart needed: yes**) · Decisions for Alex · How Alex verifies
(after the restart and the stage's lines: the runes' purchase, the three at the Tomb and at the priestess, the first
party fight's record, what Fourth does after) · Files.
