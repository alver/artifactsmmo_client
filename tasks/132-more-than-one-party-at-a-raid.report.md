# 132 — More than one party at a raid: report

## Summary
- **Start** `1117d91` (`Rework notes` on `f1b3572`, 131's top). The live World from a copy of `.ammo/storage.db` and its `-wal` of
  12-26 12:20 UTC and the 12-26 00:00 snapshot, in `D:\Temp\ammo-132` (the token removed before any read; deleted at the end). No
  request to the game. **Restart needed: yes — Ctrl+C, then Enter in the console; not inside 20:30–22:30 UTC.** Restarted before
  about 20:00 UTC today (the split needs its few minutes and the pull its 10), tonight's Fairy (Sat 12-26 21:00) plays two parties
  on the stock as it stands.
- **A** (below): the five field **two parties** above the floor at each raid; a party of one is 0% at both, so there is no third.
  The Fairy, on the bank as it stands: **First + Fifth + Second and Third + Fourth** — 6 fights at 8 min against today's trio's 3
  (A's 8-min model; the engine counts 4 a party from the windows on record: 8). The Sun: on the stock as it stands the second
  party's potions are not there (1 fight paid); with the window's kit laid in, **10 fights against 5** (17 coins against 12).
- **B** (`party.ts raidSplitSearch` on the runtime's tick, `raidSplit` and its users, `decide.ts`, `state/planner.ts raidPull`):
  the raid's step fields the best split.
  - Each party gets its own step, lead and key, called to the tile ahead; a party of workers alone is decided by its first member.
  - The kit, `raidKept` and the keys are asked for every party, at the Sun for the second party too: 10 keys, 212 Enhanced
    Splash, 163 Greater Health.
  - A loss, a brake or a short kit ends that party alone, as the runner already did party by party (on the fake: `raid-parties`).
  - Until the tick has settled a split (minutes after the boot), today's party plays.
- **C**: `party.raidParties` (absent: the best split; `1`: one party as before). `party.raidThird` stays the third when one party
  is fielded alone.
- **D**: the window's record counts a claim made before its read. On 12-25 the claim came at 21:27 and the read at 21:32 found
  nothing. The Sun's bag is `bag_of_gold`, which the record now counts.

## A — the splits (read-only, the 12-26 12:20 copy)
Every split of the five into parties of one to three (46), each party solved as `raidParty` solves today's, in turn on the bank the
parties before it left (no piece and no potion unit counted twice), at the floor 75%. Fights a window = the window over the party's
cycle (the model's: 208–222 s; ours came 169–171 s apart at the Sun), and no more than its potions pay. Ties are broken by damage.
Coins: the Sun ⌊damage ÷ 10,000⌋ (12-25: 99,589 → 9); the Fairy pays a coin per 5,000 (12-24: 59,916 → 11); 25 at most.

| raid, bank | split (in pick order) | p | damage a won fight | fights (by time / paid) | coins |
|---|---|---|---|---|---|
| Fairy, as it stands | **First+Fifth+Second** · **Third+Fourth** | 100% · 98.3% | 21,225 · 16,235 | 3 · 3 = **6** | ~22 |
| Fairy | First+Second+Third · Fifth+Fourth | 100% · 100% | 19,267 · 17,123 | 3 · 3 = 6 | ~21 |
| Fairy | today: First+Fifth+Fourth alone | 99.8% | 21,432 | 3 | ~12 |
| Sun, as it stands | First+Fifth+Second · Third+Fourth | 100% · 87.3% | 20,200 · 12,935 | 5 · **1 paid** = 6 | 11 |
| Sun | today: First+Fifth+Fourth alone | 100% | 20,479 | 5 (6 at 170 s) | 10–12 |
| Sun, the kit laid in (200 of each listed potion) | **First+Second** · **Fifth+Third+Fourth** | 97.0% · 100% | 15,226 · 19,258 | 5 · 5 = **10** | 17 |
| Sun, the kit laid in | First+Fourth · Fifth+Second+Third | 100% · 99.8% | 14,527 · 19,266 | 5 · 5 = 10 | 16 |

- **A party of one** is 0% at both raids for each of the five, on the whole bank: it falls before turn 100.
- **Pairs on the whole bank.** The Sun: First+Fifth, Fifth+Fourth, Fifth+Second and First+Fourth 100%; First+Second 97%;
  Third+Fourth 90.8%; Second+Fourth 89%. The Fairy: every pair 95–100%.
- **Potions a fight, Fairy split.** First 1 Health Boost + 1 Air Res; Fifth 8.6 Health Splash; Second 15.3 Health Splash; Third
  1 Air Res + 1 Health Boost; Fourth 20.8 Enhanced Health Splash + 0.9 Greater Health.
- **Potions a fight, Sun split with the kit laid in.** First 1 Fire Res + 31 Greater Health; Second 16.3 Enhanced Health Splash +
  0.45 Greater Health; Fifth 1 Fire Res + 1.1 Greater Health; Third 22 Health Splash + 0.5 Greater Health; Fourth 19 Enhanced Health
  Splash + 1 Health Boost.
- **Third (combat 45 now, 44 in the task).** Alone: 0% at both. As a second at the Fairy: with First 100%, Fifth 99.3%, Second
  97.3%, Fourth 98.8%. As a second at the Sun: with Fourth 90.8% (11,884 a won fight), Fifth 45%, First 0%, Second 0%. As a third
  it passes everywhere (98.5–100%).
- **Turbofish** (the board, `logs/board/`, per-character counters):
  - At the last read (12-26 12:00Z) all five are at 50 in gathering gear. An hour before the 12-25 Sun they wore Fire Shields,
    mithril rings and healing runes, with Fire Res and Greater Health; max HP 1,585–2,085.
  - The Sun 12-23: two pairs, {Dorothy, Myrtle} 9 fights / 8 won and {Orchid, Turbofish} 9 won — 17.
  - The Sun 12-25: three parties, two with 6 wins each and Dorothy alone with 2 fights / 1 won — 13.
  - The Fairy, 12-22 and 12-24: three parties each window, 4 and 3 fights each (12 and 9). A party of one passes there for
    them, never for ours.
  - Their pairs make as many fights as a trio: one fight about every 170–180 s.

## B — what changed
- **The search, `party.ts raidSplitSearch`, runs in the runtime only** (`state/planner.ts raidSplitCheck`, the five-minute tick;
  `docs/arch/planner/raid.md`, "The raid's parties").
  - With `raidParties` 1, today's party.
  - Otherwise the fighters, then the workers, that are on and free for the raid are split into parties of two or three; a party
    already running the raid's step is kept as it is.
  - Each party is solved by `raidParty`, in turn, on the bank the ones before it leave (`raidAfter`: their pieces from the bank,
    their potions and food for the window, MARGIN kept, an entry and the ways back a member).
  - The split that plays has the most fights a window. A party's fights are the window's from the windows on record
    (`raidFights`, a party's share), or fewer where its potions pay fewer. Then the most damage, then `raidBetter`'s damage a second.
    One party fielded alone is today's (the stage's raid third).
  - The kit's split is the split that plays where that one fields the most parties any split passes with. Otherwise it is, of
    those, the one with the most fights on a bank holding every brewed potion of the stage's list, then the cheapest by
    `raidBetter` (the potions at their price).
- **Cost and purity.**
  - Solves are kept per content: the members and levels, the fleet's gear wherever it is worn, the potions held. A later party's
    solve is kept by its own bank.
  - A call spends 3 solves (`SPLIT_SOLVES`). The tick calls again on a World of now, the event loop free between, until none is
    left, then keeps the split in the planner's storage (`raidSplits`) with a raw line. On the copy that took 9–13 calls of 1–18 s:
    about 100 s for the Fairy and 45 s for the Sun, cold.
  - A single search over every split in one call took 169 s, too close to the supervisor's `HANG_MS` (180 s), hence the chunks.
  - **`raidSplit` is pure on the World.** It reads `World.raidSplits`. With no split kept, today's party plays, exactly as before.
    A new content's search leaves the kept split in force until it settles.
  - A decision with the split kept, at the Fairy's pull, on fresh Worlds: First 0.5 s warm (11.3 s the first), Third and Fourth
    0.5 s. With `raidParties` 1: First 0.6 s warm (19.8 s the first). Before the review, with the search inside `decide()`, it was
    4.5 s warm.
  - The search's first call waits for the heartbeat's own checks and the pull to run first, so it adds no time to them.
- **`raidChoice`:** `name`'s party, on its bank. With two parties or more, its fights are capped at the window's (the next
  party's stock comes after it), and within a party no unit of food is in two takes.
- **The kit asks follow the kit's split.** `kitPotions`, `kitPieces`, `raidKept` and `keyWants` (every member: an entry and the
  ways back). One party asks as before (`raidKit`); a split's parties ask their window of what each one's held plan drinks.
- **`decide.ts`:** the party step's builder (`partyStep`) is shared. A worker that leads a party of workers alone takes the raid's
  step (worker rule `party`, ahead of its order). A worker in a fighter's party is pulled as before.
- **`state/planner.ts raidPull`:** every party is called, by a fighter of it, else its first member. It used to stop at the first.
- **Kept plans:** one a party (`<code>`, `<code>#2`); a party reads the one of its members.
- **`raids.ts`, `queue.ts`:** the window's tally keeps the parties' keys and the record says `parties`. `played` and `drank` are a
  party's share (fights and potions over its parties), so `raidStock` and the kit stay a party's.
- **A party of one is not searched:** each of the five is 0% alone at both raids on the whole bank.
- **Live side effects of a kept split (asked by the task, said here).**
  - `raidKept` holds every party's window of potions from the bosses' and events' parties. On the 12-14 copy with the Fairy's two
    parties, the Duskworm's party (`check-party-event` case 7) found no plan in what was left.
  - `keyWants` counts five members at the Sun. A trip behind the Sun's door (Lava Fish) is cut until 6 keys are held, not 4.
  - With two parties a take is a window's fights (`raidFights`): a window longer than the record runs a party dry. It then walks
    out and back in on a key (`kitShort`, as for one party).

## Say
1. **Each raid.**
   - **The Fairy (tonight, Tue, Thu).** The engine picks First + Fifth + Second (First leads; 100%, 21,225 a won fight) and
     Third + Fourth (Third leads; 98.3%, 16,235). That is 4 fights a party (the windows on record), 8 a window, about 22 coins.
     A's 8-minute model gives 3 + 3. Its takes are within the bank. The Fairy has no key: 2 Enchanted Potions each, 14 banked.
   - **The Sun (Mon, Wed, Fri) on the stock as it stands.** One party, today's First + Fifth + Fourth (100%, 20,479, 6 fights).
     **5 keys an entry** with two parties, 3 with one.
   - **The Sun with the window's kit in hand.** The split depends on how much is laid in:
     - A's table (200 of each listed potion, every order tried): First + Second and Fifth + Third + Fourth, 5 + 5 fights at the
       model's 211 s, 17 coins.
     - The engine with 400 of each and 10 keys (`check-raid-parties` case 3; the larger party first, 6 fights a party from the
       windows on record): First + Fifth + Third (100%, 18,751) and Second + Fourth (89.3%, 17,294), 6 + 6 = 12 fights. That is
       about 20 coins (about 16 at the measured damage, 0.81 of the sim's on 12-25).
     - The kit's split the engine asks for on today's stock (every brewed potion laid in, the cheapest by `raidBetter`): Fifth +
       Third + Fourth and First + Second.
     - Either way it is two parties, about 10–12 fights and 16–20 coins a window, and it needs 10 keys a window (an entry and a way
       back each); 3 are held.
2. **The kit a window against the stock.**
   - **The Fairy's split** drinks a window (4 fights × MARGIN): Air Res 10, Health Boost 10, Health Splash about 115, Enhanced
     Health Splash about 100, Greater Health about 5. Held: 13, 44, 611, 110, 17. **It is in hand for tonight.**
   - **The Sun's second party** needs about 342 Enhanced Health Splash a window for both parties (110 held) and about 40 Greater
     Health (17 held). Health Splash (308 of 611) and Fire Res (15 of 95) are in hand.
   - **The leaves are banked.** Enhanced Splash needs Torch Cactus Flower 5,879, Coconut 248, Lava Fish 125 (no key trip), and
     Magic Sap: 0 held, 15 Magic Wood each, 1,490 Magic Wood banked = 99 sap = 198 potions. Greater Health needs Glowstem 3,592,
     Egg 142, Algae 2,368.
   - **Who.** The sap is a woodcutter's craft (Second, woodcutting 50); Third brews (alchemy 50). Short by about 34 Enhanced
     Splash after that, so about 250 Magic Wood more (Second).
   - **Asked now.** On the copy the kit's split at the Sun is Fifth + Third + Fourth and First + Second. Its asks: Enhanced Health
     Splash 212, Greater Health 163, Health Splash 464, Fire Res 24 (a kit window is `raidStock`'s 12 fights a party), and 10 keys.
     The leaves are banked: about 51 Magic Sap from the Magic Wood (Second), 82 Eggs, Glowstem and Algae (Third brews). The keys
     are 7 short: 280 Baby Red Dragon kills, about 5 h of Fifth.
   - **Mon 12-28: probably not.** The Sun plays two parties only if the second party's potions (about 100 Enhanced Splash and 150
     Greater Health beyond today's stock) and 7 more keys are in hand by 21:00 UTC. The engine asks for all of it from the restart.
     Whether it lands in the 54 hours was not measured (no road run). Otherwise it plays today's trio, as on the copy.
3. **The dates.**
   - **The queen** (59 of 75, 16 left). With two parties from tonight: 8 tonight, 8 on Tue 12-29, so **12-29**. With one party
     tonight: 12-31. Today's single party: about 01-02.
   - **king_of_the_sun** (6 of 100). One party: 6 a window, about 02-01. Two parties from Wed 12-30 (the kit brewed by then):
     12 a window, 88 after Monday, so about **01-15**.
   - **ultimate_rune** (the Powerful Rune for 150 Sonnengott Coins, 9 held). One party: about 9 a window, about 02-01. Two:
     about 16–20 a window, so **about 01-13 – 01-15**.
4. **A third party** needs a party of one to pass. Each of the five alone is 0% at both raids on the whole bank: no piece or
   potion the bank holds keeps one standing for 100 turns. With five characters two parties is where it stops.

## The stage's lines for the chat
None needed: absent, `party.raidParties` is the best split. `{"party": {"raidParties": 1}}` keeps one party a raid, as before.

## Decisions for Alex
- None. With the restart the planner searches each raid's split on the tick (minutes after the boot) and plays it from the next
  window; `{"party": {"raidParties": 1}}` keeps one party.

## How Alex verifies
- After the restart, from 20:4x UTC on a raid day, two raid steps. Tonight: `raid:enchanted_fairy@First#…` with Fifth and Second,
  and `raid:enchanted_fairy@Third#…` with Fourth (Third's why: "the raid: enchanted fairy (Pixie) with Fourth (Third leads; …").
- The window's `raid` record says `"parties": 2`, and its coins and bags count the claim.
- With `"raidParties": 1` on the stage, one step as before.

## Proof
- `check-raid-parties` (new; red on `1117d91`: `raidSplit` absent), 5 cases, each split searched as the runtime does
  (`raidSplitSearch` to the end) and kept in the World:
  - the Fairy's two parties at the floor in what is held, disjoint, each member's choice its party's, the takes and sets within
    what is held;
  - the Sun as it stands: one party plays, today's; the kit's split is two parties of five (its asks: Enhanced Splash 212, Greater
    Health 163) and `keyWants` five members; a World with no split kept plays today's;
  - the Sun with the kit laid in and 10 keys: two parties of five, 2 keys each, `keyWants` five members;
  - `raidParties` 1: today's party, its plan `raidPlan`'s;
  - a party of workers alone: Third's own decision is the step.
- `raid-parties` (new scenario on the fake; red on `1117d91` for D and the tally's parties):
  - two parties fight from the opening;
  - Dee's ends alone with no key left, Ann's to the pool's end;
  - the tally counts both and the two parties;
  - the keys are spent member by member;
  - the claim before the read is counted.
- **What moved.**
  - Nothing in the existing checks: a World with no split kept (every fixture) plays today's party, exactly as before.
  - While the split was decided inside `decide()` (before the review), `check-sun-keys` (3 of 11) and `check-party-event` (case 7)
    moved. On their copies the Fairy played two parties, which moved its kit and its kept potions, and the Duskworm's party lost
    them. The review called that decision impure (a hard rule), and the runtime now keeps the split.
- The other raid checks and every raid scenario are green.
- **The gate** (`1822fef`, a clean tree): typecheck ok; `npm run check` **281 of 281** (523 s); the UI built into a temp directory
  (the worker's rule `party` is on the page's order).
- `s9-decisions --compare` against a run on `1117d91` (a scratch worktree): **215 of 215 rows identical**; the median decision 218 ms
  (235 ms on the start), the first on a World 6.8 s (6.8 s).

## The reviews
- **Review 1: 15 findings, 8 repaired.**
  - The Sun's second party had no kit or keys asked (now the kit's split).
  - The window's potions were doubled (now a party's share).
  - `decide()` read a search with state across calls (the search moved to the runtime's tick; `World.raidSplits`).
  - The doc said "one party until solved".
  - The asks flipped while a search ran (the kept split stays in force).
  - D was matched by the minute only (now the raid's name too).
  - `sync.md` was not updated.
  - The report and its row were missing.
- **Review 1: 7 answered.**
  - No party of one: each is 0% alone.
  - Proof 2's gaps (below).
  - The Duskworm's potions are a cost the task asks for, and it is said under B.
  - `order.md` was reworded to fit its budget, meaning kept.
  - `kitWhy` reads admitted plans.
  - The cost per World (measured: 0.5 s warm with the split kept).
  - `raidPull` judges on its own World: at worst one step dropped once.
- **Review 2: 16 findings, 4 repaired.**
  - The search's first call ran inside the heartbeat beside the pull (it now yields first).
  - With `raidParties` 1 a split was stored and logged (now nothing).
  - `raid.md` carried a dated measurement.
  - The report gave the Sun's split three ways (now one statement, and Mon 12-28 answered).
- **Review 2: 12 answered.**
  - The planner's half of B (`raidPull`, the steps written) is not run on the fake. `check-raid-parties` case 5 runs the
    decisions on the copy. A fake scenario with a settled split would need the search on made-up fighters: left out for time.
  - A party that runs dry or brakes with two parties is not run. The runner's ends are its party's (`p.members`, `p.key`),
    unchanged code; the loss-to-end case is run.
  - With a split kept live, `raidKept` and `keyWants` move as said under B (the checks' fixtures keep none).
  - No `s9`/gate line in the draft (now there).
  - No party of one.
  - The take is capped at the window's fights.
  - `order.md` reworded.
  - `raidKeep` compares names.
  - `kitWhy`.
  - The food de-duplicated for a running party.
  - The memo rule: the search's state is the runtime's (like the kept plans). `decide()` and every road read the split only
    through the World; a road plays no raid.
  - Runners pause up to about 13 s a chunk while a new content is searched, the event loop free between chunks; a kit member
    blocked shrinks the kit's split until the next search; `raidPull`'s World.

## Files
`src/plan/planner/{party,decide,stage,types}.ts`, `src/state/{planner,raids,queue}.ts`; `scripts/check-raid-parties.mts`, `scripts/scenarios/raid-parties.mts`, `scripts/harness/fake.mts` (`raid.late`, the reward row's description), `scripts/fixtures/copy-2026-12-26-1220.json`; `docs/arch/planner/{raid,party,stage,order,needs}.md` (`raid.md` new: the raid's sections moved out of `party.md`, which was over its budget), `docs/arch/{README,scenarios,checks-party,sync}.md`, `docs/journal.md`; `docs/tasks.md`.
Run: 12-26 13:19–15:52 (local) · claude-opus-5-5 · gate 1 run, 523 s · review: 31 findings, 12 repaired / 19 answered
