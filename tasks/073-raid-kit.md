# 073 — The raid's kit: its fight potions brewed, the party's runes listed; a boss's loss at what it costs

Read first: `tasks/072-raid-way-in.report.md` (proof 2; decisions 1, 2 and 4), `docs/arch/planner/party.md` (the kit,
the party's step, the party's runes, the party's potions are kept, the raid), `docs/arch/planner/needs.md` (the
raid's way in), `docs/arch/planner/stage.md` (`party`), `docs/arch/fight.md` (a loss in play, the brake),
`docs/arch/planner/money.md` (rule 4, the party's gold).

## Why
- The first window is Thu 12-03, 21:00 UTC. 072's proof on the 12:25 copy: with one aura rune the raid passes at 77%
  — about four lost fights an hour, three Enchanted Potions each, so the stock of 13 ends the window within the
  hour; with two, 98%. And no raid plan passes without Greater Health: the bank holds 8 (the bosses drank the rest),
  7–8 fights. Nothing brews them back, and 070's rule buys no rune where a plan passes.
- 072 prices a lost boss fight at the boss's 24-hour block, a whole day of the party's time. So the priestess is
  planned at 100% on 24 Health Splash a win (5,830 s of brewing for a fight of 180 s), and the pick test that keeps
  a boss the party's counts no brewing: the farm would drink the stock the raid stands on. The chat took
  `lich_please` and `take_her_down` off stage 4 until this is built (both first kills are done).

## Where this starts
The top of `origin/rework`: 072's commit or later — name it. The working tree may hold the planning chat's files:
`stage.json` (stages 4 and 5 now carry `"party": { "third": "Fourth", "raids": ["enchanted_fairy"], "runes":
{ "healing_aura_rune": 2 } }`; stage 4 lists no boss), `docs/state.md`, `docs/decisions.md`, this file and
`tasks/074-stage-5-rehearsal.md` (read-only; it may run beside this one in a session of its own).
The live World as the chat read it at 13:47 UTC on 12-02: gold 26,022; Greater Health ×8, Health Splash ×609, Health
Boost ×232; one aura rune; glowstem leaf ×126, algae ×602, no egg, no milk, no nettle, no salmon; 31 hideout keys,
312 tomb keys; First 46, Fifth 46. The service ran 071 (`9aafc4b`) since 12:21; a restart for 072 is asked.
Every proof on the live World names its copy (the newest `log` line's time, the gold, Greater Health, aura runes).

## A. The raid's fight potions are brewed
- While a raid is listed and read, its kit plan names its potions a fight: the runes held and listed (B), the
  bank's potions, and each potion the fleet brews now (`brews`) as if a window's worth were held.
- Each potion of that plan the fleet brews is the brewer's need (072's `raidWayParents` is the shape, the same
  rank): a window's worth — `RAID_STOCK` 60 fights × its units a fight, wearer by wearer — less the bank's and the
  bags'. It opens under half a window's and stays open to the whole.
- Its chain is a need's: the bank's materials, the gather, a worker's kills for a drop (the egg is the chicken's;
  never a fighter's kill, and the cooking holder's rule stands), the mushroom by the potion's way. **Nothing is
  bought for it** — the salmon's exception is the way-in potion's alone.
- The raid's choice goes on in what is held: its step does not wait for an open need; an entry's fights are capped
  by the stock, as built.
- "No potion is a need" stays for a fight alone and for a boss.
- The why: "worker, the raid's kit: Greater Health Potion ×52 … 8 held of 60, for the window of 12-03 21:00Z".

## B. The party's runes are listed
- `stage.json`, a stage's `party`: `"runes": { "<code>": <count> }` — the runes the party holds while the stage is
  in force, read as `third` and `raids` are (a code no merchant sells for gold, or a count that is not a whole
  number from 0 up: reported and ignored).
- Short of a listed count (worn, in the bags, banked) the rune is wanted as a passing plan's rune is (`partyWants`,
  `partyGold`, `partyRune`): its gold kept aside, one bought at a time as soon as the bank frees it, the way-in's
  fare first; bought by the member the raid's plan gives it to with it laid in, else by the first fighter.
- 070's rule stays for a rune no stage lists.

## C. A boss's loss at what it costs
- In play a boss's party loss follows the brake's rule, as a raid's does: an outcome, no block while play is
  credibly above the floor; the brake blocks the boss when play misses its forecast.
- `lossSec` is the way back and the next entry's keys; the block's day leaves it.
- The pick test (a boss after its first kill): a member's rate counts the plan's potions a win at their chain,
  shared among the members, in the win's seconds — a boss stays the party's only while it pays with its potions. A
  listed first kill is taken as now, on the potions it needs.
- The whys follow: the potions a win and their seconds, each member's rate with them.

## Rules
- `stage.json` is the planning chat's: not edited; the proofs use a scratch copy (the file as it stands, with
  `lich_please` and `take_her_down` back on stage 4's list).
- No request to the game. The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further).
- A and B are dated by the window of 12-03. If C cannot be built without changing how the brake counts a fight
  alone, say so and stop on C; A and B go on.

## The proof
1. Checks and scenarios, red before the change (show it):
   - A: with the raid listed and Greater Health ×8 the need opens — the brew, the glowstem from the bank, the eggs'
     hunt by a worker (which, and why that one) — and closes at 60; no raid listed: no need; a potion of the plan
     the fleet cannot brew: no need, named in the raid's why.
   - B: the stage's count 2 with one held: wanted, its gold kept aside, the fare first, bought when freed; with two
     held: nothing; no `runes`: 070's rule as before; a bad code or count: reported, ignored.
   - C: a boss's party loss in play: no block, the party goes in again on its next entry; losses under the
     forecast: the brake's block; the pick test with a plan of 24 splash a win: not the party's; with a plan of no
     potion: the party's. Every recorded plan of a fight alone as before.
2. The live plan lines from a zero-call scratch service on the live World (the copy named) with the scratch stage:
   - the raid's kit plan and the needs' lines: each potion, the count, who hunts and gathers what, the hours;
   - the rune's line: wanted, the gold it waits for;
   - the priestess and the lich with one aura rune and with two: p, the potions a win, each member's rate with and
     without them, played or not — against 072's plan;
   - the raid with a window assumed open, 13 Enchanted Potions and 60 Greater Health laid in, with one rune and
     with two: p, the damage a won fight, each member's take, the fights the potions pay; and with two runes and no
     Greater Health.
3. The gate: `npm run typecheck`, `npm run check` whole, a UI build into a temp directory if the page changes; the
   reference follows: `docs/arch/planner/party.md`, `docs/arch/planner/stage.md`, `docs/arch/planner/needs.md`,
   `docs/arch/planner/money.md`, `docs/arch/fight.md`, `docs/arch/checks-party.md`, `docs/arch/scenarios.md`,
   `docs/journal.md` if a record changes; `check-docs` green.
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they differ
   from `HEAD`), then `073: the raid's kit` (this task with it).

## Report
`tasks/073-raid-kit.report.md`, **at most 50 lines**: Summary (A to C as built, or where it stopped; the raid's kit
plan and its needs with their hours; the bosses' plans before and after; the checks red and green; the gate's line;
**restart needed: yes**) · Decisions for Alex · How Alex verifies (after the restart: the eggs' hunt and the brew —
Greater Health back to 60; the rune's `rune` record once the bank frees 25,000; Thursday's window as 072's report
lists it) · Files.
