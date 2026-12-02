# 070 — The party plays: a worker as its third, its runes bought: report

## Summary
- Started on `origin/rework` at `92d0623` (069). **A and B are built; restart needed: yes.** No new step kind, interrupt class or second role: the third is pulled into the fighters' party the way a fighter member is.
- **A.** `stage.json` gets `"party": { "third": "<name>" }` on a stage. An unknown key of `party` is named in what the file left out. A third that is a fighter, is off, or names nobody is ignored and named on the Stage card. `partyChoice` adds the third to the fighters it chooses from and doesn't ask its own pick. Fourth stays a worker (stage 4 stays in force with Fourth at combat 31) and is pulled in when a fighter decides the party. Its own decisions stay a worker's. The party's XP counts Fourth's level in the average, and the forward model plays the same trio.
- **B.** If no party passes in what it holds, a second pass places only the merchants' runes on the held plan's sets (0.1–0.5 s a solve). A rune the fleet doesn't hold is bought by the member that wears it, at the Rune Vendor: in play a `merchant` interrupt [buy, bank it]; on the road, at the next decision. It is bought when the bank's gold, after the floor and a due expansion, covers it; otherwise the party waits and the fighter's why says "the party (Lich: First, Fourth, Fifth) waits: 2 Healing Aura Rune: 50,000 gold; the bank frees 18,589". While runes are wanted, their gold is kept aside: the exchange's rule 4, the merchants' order and the healing rune don't spend it.
- **Two rules I added that the task didn't spell out:**
  - An entry's keys are counted across all members: with 2 hideout keys held, the party waits for a third.
  - A listed boss stays the party's after its first kill, while it is every member's pick (`party.md`'s wording; the code needed an open listed target, so the priestess would never play again after `take_her_down`). Of two such bosses, the one with more XP an hour plays.
- **Today no rune is needed.** In what they hold, the trio passes the lich at 100% (74 turns) and the priestess at 84–96%. The rune path only fires without Greater Health Potions: the lich trio goes from 8.5% to 98% with two aura runes.
- **Checks:** `check-party-third`, 7 cases. On `92d0623` 6 of 7 fail; case 3 (no third or no boss listed → no party) holds there too. All 7 pass now.
- **Live plan lines** from a zero-call service on the 09:00 copy, with the scratch stage: 4 boots, every GET served by the mock, every POST refused.
  - **The lich's first kill:** First leads First, Fifth and Fourth. 100%, 74 turns, 162 s a win, a tomb key each. XP an hour at the party's level 40: First 9,763 (its pick 3,024), Fifth 10,475 (3,859), Fourth 10,808 ("the third"). First wears its healing rune, no aura rune. Potions from the bank: First 20 Greater Health, Fourth 4 splash and 2 antidotes, Fifth 1 Greater Health.
  - **The priestess's first kill:** 96%, 89 turns, a hideout key each; 11,561 / 12,383 / 13,097 an hour.
  - **After both first kills:** the lich's chunk (6 kills, 10.4k / 11.0k / 10.3k), within 2% of the priestess's. With the lich off the list (as once the average passes 40): the priestess, 3 kills an entry, 84%, 10.2k / 10.6k / 10.7k. First takes 73 Greater Health for those 3 kills, Fourth 19 splash.
  - Second and Third stay on worker steps.
- **The 6-day road from 12-02 09:00, with the scratch stage → without:**

  | | 47 | 48 | 49 | 50 |
  |---|---|---|---|---|
  | First | 12-02 17:11 → 21:21 | 12-03 09:18 → 13:13 | 12-04 03:32 → 07:22 | 12-04 20:31 → 23:31 |
  | Fifth | 12-03 03:30 → 06:41 | 12-03 19:15 → 23:50 | 12-04 12:12 → 15:49 | 12-05 05:08 → 07:14 |

  - Fourth's combat 32 on 12-02 10:18 (without: 12-04 20:00), 33 on 12-05 07:36 (12-06 07:00); mining 42 → 48 in both.
  - The party plays 12-02 09:00–13:28: the lich 11 wins in 0.5 h, the priestess 18 in 1.0 h. It spends 15 tomb keys and 24 hideout keys. Points 52 → 69 (without: 65).
  - **Potions stop it, not keys.** By +5 h the bank's 209 Greater Health and 651 of 672 splash are gone. Nothing in the road brews them back, while hideout keys pile up again (154 by +48 h). This is 069's ×20 overcount (D: a restore or splash potion counted one a proc, not one a fight). It caps a priestess entry at 3–4 wins (068 measured 8–12) and makes the road's party look short.
- **The gate:** `npm run typecheck` clean; `npm run check` **172 checks: 172 ok, 0 known, 0 failed — 397 s**; `check-docs` green (`docs/arch/checks.md` at 29,997 of 30,000: the party checks' lines tightened to make room).

## Decisions for Alex
1. **`stage.json`** (the planning chat's): stage 4 needs `"party": { "third": "Fourth" }` and `lich_please`, `take_her_down` in its achievements. The file is read on change; the code needs the restart.
2. **The runes:** nothing is bought today, because the rule buys only where runes are needed to pass. With two aura runes the trio wins 96–100% and drinks fewer potions. Options: a "buy where it pays" rule (as the healing rune's 5%), or buying for the raid (069: 73% with none, 94% with one).
3. **The potion overcount (069 D) before farming the priestess:** today each entry withdraws ~20 Greater Health a win, spends a key a member every 3–4 wins, and the road's party ends after 1.5 h. Fix it in 071 as planned, or as a small task first.
4. **A boss after its first kill** keeps playing while it is every member's pick. The lich pays the trio until the average passes 40 (First's 47: 12-02 17:11 on the road). If only the lich's first kill was meant, take `lich_please` off the list once it is done.
5. **Cosmetic:** a pulled member's why is the deciding fighter's ("fighter, the party's first kill: …" on Fourth's card). That predates this task.

## How Alex verifies
- `npm run check -- party-third`.
- After the restart and the stage's lines:
  - The Stage card shows no "party.third … (no worker that is on)" line.
  - Fourth's running step ends `dropped` ("joins the party vs lich").
  - The three walk to the Tomb (9, 8 underground) with a tomb key each; then the priestess through the Mine (3, −4), a hideout key each.
  - Each fight is a `party` record in `logs/journal/<day>.jsonl` (members First, Fourth, Fifth; boss, turns, each member's xp, drops and final HP). The first one answers 039's unread rules: whether each member rolls the drops, and where a fallen member wakes.
  - After the party, Fourth's why starts "worker".
  - No rune purchase is expected now. If a party ever waits for runes, the fighter's why says so, and the purchase is a `rune` record with `code` `healing_aura_rune` plus a `spend` record.

## Files
- **Engine:** `src/plan/planner/party.ts` (`partyChoice`, the `runes` mode, `missingRunes`, `partyWants`, `partyGold`, `partyRune`), `stage.ts` (`party`, `thirdOf`, `thirdOff`), `types.ts`, `decide.ts`, `forward.ts`, `market.ts`, `consumables.ts`; `src/state/planner.ts` (`partyRuneCheck`), `eventorders.ts`, `stage.ts`.
- **Checks and docs:** `scripts/check-party-third.mts`, `scripts/fixtures/world-2026-12-02-0900.json`; `docs/arch/planner/{party,stage,order,money}.md`, `docs/arch/checks.md`, `docs/journal.md`, `docs/tasks.md`; this report.
- **Scratch** (`D:\Temp\ammo-070`): `live.db` (the copy; the token in it never read), `mkworld.mts` → `world-{live,scratch,nothird}.json`, `stage-scratch.json`, `probe*.mts`, `decide.mts`, `fwd*.mts`, `b2.mts`, `why-stop.mts`, `seed.mts` + `svc\` (the service's copy) → `lines1–4.txt`, `road-*.jsonl`, `road6*.json`, `red.txt`, `gate3.txt`; the scratch worktree of `92d0623` removed.
