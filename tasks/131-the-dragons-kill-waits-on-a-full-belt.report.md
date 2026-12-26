# 131 — The dragon's kill waits on a full belt: report

## Summary
- **Start** `1e9ee45` (`Rework notes` on `0f79c51`, 130's top; the task's second version, D, came at 12-26 09:30 UTC and is in it). The
  live World from a copy of `.ammo/storage.db` and its `-wal` of 12-26 09:21 UTC and the World snapshots of 12-25 and 12-26 00:00 UTC, all
  in `D:\Temp\ammo-131` (the token removed from the copy before any read; deleted at the end). No request to the game. **Restart
  needed: yes — Ctrl+C, then Enter in the console; not inside 20:30–22:30 UTC.**
- **The cause.** Two waits printed as one line. (1) "88 of 99" (12-25 03:12–04:23, 09:32–10:25; 12-26 04:10): `CUTS.belt` read the
  belt's held (the bank above the window's 12, the bags, the worn) against its want — a chunk of the step's kills (82) × 1 a win ×
  `MARGIN`, 96–99 — while a trip takes 11 (the bag's food: 16 Cooked Chicken a kill). The kit's ask reads the same held against the
  window's 12 + the keys' belt 99: one number, 11 asked, 11 waited for, with 88 potions in hand. (2) "100 of 96/97/99" (12-25
  04:28–07:38, 08:46–09:14, 10:51–11:22; 12-26 07:08): not `CUTS.belt` at all — task 093's line for a stock whose monster no capped
  fighter is free and admitted to (`train.ts capHunters` empty), which printed the belt's count whether it was short or not; the key's
  leaf then had no source for Fifth (`pickSource` none, skipped without a cut), and the kit's ask was closed because the belt was full.
- **What empties the hunters**, reproduced on the snapshots: the farm party (First, Second, Fourth, or with Fifth) holding them; the
  deciding hero's own ended party step, still `current` at its decision (07:38: Fifth out of the farm; 12-26 07:08: the line printed
  with the kill as the chosen step); a hunter kept from the pass before ("one hunter stays one": Fifth's kill skipped while First, its
  hunter, is free). **Not reproduced:** why Fifth, free at the goblins, was not among them at 04:28–05:38 — on 12-25's World made like
  04:28 (112 Fire Res, 3 keys, the farm's three sets reserved, Second on the only Moonlight Staff) Fifth is admitted at 97% and its step
  is the kill. The live World of those minutes is not on record; the next one says it (C).
- **B** (`consumables.ts beltTrip`, `StockPlan.per`; `decide.ts` the belt's cut). The kill is a candidate while the belt held covers its
  next trip: its kills a trip (`standPlan`'s: a stack of each potion, its food in the bag's room; the step's kills at most) × its units a
  win, `MARGIN` kept as the take keeps it (11 kills: 14 Fire Res). The belt's want is unchanged — the brewer fills it beside the kills (the kit's ask "… ×10 … 121 held of 131 (…; the keys' belt
  98)" stays open while the kill goes).
- **C** (`decide.ts` the why). A stock short (a belt: of its trip): what it lacks and who brews it — "the Baby Red Dragon's kill waits
  for its belt: 6 more Fire Res Potion (8 of 14, a trip), brewed by Third (3 Sonnengott Key for the god of the sun's way in)". A stock
  held that no capped fighter takes: each one's reason, the decider's own last step not counted ("…'s kill, its potions held, waits for
  a hunter: First in a party, Fifth not admitted"). A full count is never said as a wait. The silent skip is now a cut: `hunter` (the
  stock's hunter is another capped fighter, free).
- **The hunter lock** (`decide.ts`, the repair of the second review). A belt's kill is its kept hunter's only while that hunter hunts
  there: free on other work, any capped fighter takes it. Before, a hunter kept from the pass before ("one hunter stays one") held
  the kill from every other capped fighter whatever it did, with no cut and no line — reproduced (First kept, on its tasks: Fifth's
  kill skipped), the shape of 12-25 07:54–08:28 (no line, no kill, the belt full). A stock that is no belt keeps 093's rule.
- **D** (`decide.ts` `CUTS.keys`, `train.ts kitWait`; `party.ts kitPotions`, `Raid.drank`, `state/raids.ts`). A trip behind the keyed
  door goes only while the keys held after it cover the next window's entry for every member (3; not the ways back), whenever the
  window is, and only for a bagful, or for all the ask lacks (the potions short × the leaf's units in their recipe tree) when that is a
  tenth of a bagful at least — never a key for a handful (the 3 fish of 08:54); `kitWait` reads the same entry floor. A kit potion the windows on record drank is asked as the window's fights (`raidStock`: the most of the last three × 1.5,
  12 to 33) × the most a fight of those windows drank, not the kit plan's units a fight: the Sun's Enhanced Health Splash **106**
  (53 in 6 fights on 12-25: 8.8 a fight × 12; it asked 360), Health Splash 232 (291), Health Boost 24 (12), Fire Res 12 (the
  window's keep, as before); every potion of every listed raid's kit that a window on record drank moves so (the Fairy's too). Read
  literally, "×1.5 of what a window drank" would be 80, but it would drop the 12-fight floor and leave the Fairy's 3–4-fight windows
  with 6 Air Res; the per-fight reading keeps the floor.

## Say
- **The cause** in a line: the "100 of 96" wait was not the belt — it was the line for "no capped fighter free and admitted", printed with
  the belt's count; the real belt waits ("88 of 99") waited for a whole chunk of potions while a trip drinks 11.
- **The hours on the copy** (12-26 09:21 UTC storage, the planner's own `stockHours`; 1 key held, 6 wanted, Fifth the hunter at 66 s a
  win, 31 kills a trip with the porkchop): the **2 keys short of an entry (80 kills): 1.6 h** of Fifth, the belt held (95); the **5 short
  of the window's 6 (200 kills): 8.0 h** — 4.0 h of Fifth's kills and 4.0 h of the bill (~105 Fire Res to brew: Maple Sap by the
  woodcutter, 1 banked, then Third's brews), the making beside the kills. Live, Fifth has been on the dragon since 12-26 07:08 UTC.
- **Keys by Mon 12-28 20:30 UTC**: 58 h from the copy against 8.0 h serial — **6 expected** (the drop is 1 in 40: 200 kills give 5 on
  average; their 95th percentile, ~290 kills, is ~2 h more of Fifth). None goes on fish now: the kit asks 106 Enhanced Health Splash
  with 110 held, so no Lava Fish is asked (before: 360 asked, "a key for 3 fish" at 08:54).
- **The Dusk Beetle and the Sandwarden** follow the same rule: their kill waits on a trip's potions, not the chunk's (the Sandwarden
  5 kills a trip behind its fare; its "Greater Health Potion 4 of 84" of 12-25 07:38 is short of a trip too, still a wait); `check-kill-belt`
  (the Dusk Beetle) and `check-farm-raw` (the Sandwarden) are unchanged.
- **What else waited on a belt its why counted as full** (the journal from 12-24 21:18 UTC): the dragon 27 steps (above), the Sandwarden
  once (12-24 21:22, "Greater Health Potion 101 of 43"), the Fennec once (12-26 09:47, "Greater Health Potion 208 of 92") — the same
  no-hunter line. The Sandwarden's real shorts ("4 of 84", "21 of 43", 32 steps) stay waits under B where its held is short of a trip
  (5 kills a trip behind its fare).
- **D, why the kit's ask swings** (164, 90, 366, 276, 191, 377, 360 between 12-25 16:40 and 12-26 08:51 UTC): the want is a window's
  fights (12, the floor: 6 the most of the last one × 1.5 = 9) × the kit plan's units a fight, and that plan is solved on the bank as it
  stands (laid with a window's worth where less is held): the members' sets swap potions as the bank moves — 7.5 to 31.4 Enhanced Health
  Splash a fight in one day — while the window of 12-25 drank 53 in 6 fights (8.8 a fight).

## Left out
- The cause of the 04:28–05:38 stall with Fifth free and "no capped hunter" said is not found (above): C's line now names each
  fighter's reason. Tested and ruled out on the snapshots: Fifth's block (its set has the Adamantite Sword, which First wore), the farm's
  sets reserved, Fifth's place. Not tested: a kill past two chunks at the potions' field price (`pick.ts`), which drops the leaf with no
  cut (`decide.ts`: `pickSource` none), as before.
- A belt whose trip is under ~6 kills may still take its potions as a sliver (`decide.ts fightPlanFor`), as before.
- The deciding hero's own ended party step counting as "in a party" (`capHunters`, memoised per World, not per decider) is left as it
  is: it shapes only the line (its reason list skips the decider) and the workers' role cut.
- D's sizing reads the windows that recorded their potions (`window` records with `potions`, every one since 12-03); `raidKept` (the
  bosses' pools) still keeps the plan's window, not the record's.

## Stage lines
None needed.

## Gate
- Typecheck ok. Area checks: `check-sun-keys` (11), `check-kill-belt`, `check-farm-raw`, `check-alone`, `check-emperor`, `check-farm`,
  `check-island`, `check-island-bank`, `check-lab`, `check-level-first`, `check-party-kit`, `check-planner`, `check-raid-kit`,
  `check-raid-pieces`, `check-raid-proc`, `check-spawn-belt`, `island-secured`, `raid-key`, `transition-key`: all ok, nothing moved.
- New and changed: `check-sun-keys` case 10 (B, C: 88 above the window the kill goes for an 11-kill trip, Third's brew asked beside;
  100 above it goes, no wait said; 8 above it waits "6 more Fire Res Potion (8 of 14, a trip), brewed by Third") — red on the start
  (88: the kill waits, "Fire Res Potion 8 of 98"); case 6 rewritten for D (1 key: no trip, the window near or far; 6 held: the trip for
  a bagful (5 keys left); a handful — 3 fish short with the rest banked, or 1 potion short with none banked: none; the kit by the
  record: 106, 12, "8.8 a fight drunk at most") — 130's door rule replaced. Proof 1's 112 banked does not fail on the start in any
  World built here (the stall is not reproduced): its leg (100 above) is green on both; its other leg, First the kept hunter on
  other work, asserts Fifth's step is the kill (before the lock's repair, on 12-25's World so made, Fifth's step was a goblin task).
- `npm run check`: **279 of 279** (501 s) on the clean tree, noted on `44012c9`; a first run was stopped for the second review's
  repair (`check-lab` case 2 reads 093's stock line, which C had reworded: restored, it now prints only when short).
- Reviews: two rounds, **29 findings, 13 repaired / 16 answered**. Repaired: the hunter lock, `check-lab`'s line, a key for a
  handful (twice), a non-belt stock's full count, the hunter line read without the trip, `MARGIN` in a trip, proof 1's legs,
  `checks-cap.md`, `party.md`, `belt.count` in `food.md`, the quoted counts, the report's sizes. Answered: the 04:28 stall not
  reproduced (Left out); the per-fight sizing (above: the 12-fight floor); every raid's recorded potion moves (the rule is the
  record's; a window that ran out would record less — the most of three windows and the floor bound it); the `hunter` cut and the
  reasons line (the task's "who the hunter is on a pass"); the doc trims (budgets); the sliver and `pickSource`'s silent drop (as
  before); the `Raid.drank` shape (a World from before has none: no read of it); the placeholders (filled here).

## Files
`src/plan/planner/{consumables,decide,party,train,types}.ts`, `src/state/raids.ts`; `scripts/check-sun-keys.mts`;
`docs/arch/planner/{food,needs}.md`, `docs/journal.md`; `docs/tasks.md`.
Run: 12-26 10:20–12:00 (local) · claude-opus-5-5 · gate 1 run, 501 s (a first stopped) · review: 29 findings, 13 repaired / 16 answered
