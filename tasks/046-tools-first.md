# 046 — Tools first: the tool that saves most, made before the rest; coins off the floor

Read first: `tasks/027c-tools.report.md` (work (c) and Alex's two rules), `tasks/044-wears.report.md` (the bag's coins
share the tools' leaf), `CLAUDE.md` (gear by need: the tool's rule; the roles' tiers; tasks and coins).

## Where this starts
The top of `origin/rework`: 045's commit; if 045 is not there, say so and stop. The working tree may hold the
planning chats' files (`docs/rework.md`, `docs/season-plan.md`, `stage.json`, this file, another chat's task files).
Anything else uncommitted: say so and stop.

## What is (the chat's read of 11-28: the journal, `logs/status.json` of run `f9ro`, the World of 00:00 UTC)
- **Alex asked why there is still no gold pickaxe.** Fourth mines at 37 with an iron pickaxe (−20%); a gold one
  (−40%) asks mining 30 and weaponcrafting 30, and Second holds weaponcrafting 30 since 02:56 UTC on 11-28.
- **The bank covers a gold pickaxe today, with no coin**: 7 gold bars of about 275, 2 dead wood planks of 52, 2
  magical cures of 8, 1 topaz of 21 (cut at 20:33), 2 demon horns of 2 (6 dropped that morning, 4 went into two gold
  helms). A gold axe for Second (woodcutting 35) the same: a ruby, 3 red cloth, the bars, planks and cures.
- **Nothing asks for it.** `gear.ts` work (c) takes "the lowest-level tool that improves on the one held and pays;
  the next tier is judged once that one is held" (027c, when weaponcrafting stood at 20). Fourth holds iron, so the
  need is the Steel Pickaxe, and the gold one is never judged. At 15:14 Second made a Steel Axe for itself (2
  astralyte crystals, 24 coins) with the gold axe's bill in the bank.
- **The steel tools wait for coins since 11-25** (2 astralyte crystals a tool, 12 coins each). The bank held 65
  coins at 00:00 and about 85 at 20:37, and `COIN_FLOOR` (017: "a guess", for a cancel's one coin) keeps 50 of them.
  On 11-28 to 20:37 the three workers gave **19.7 hours** to `src:tasks_coin` steps (Third 9.0, Fourth 6.9, Second
  3.8) for 52 coins banked; the why at 20:36 still reads "coins: 54 short for Steel Pickaxe for Fourth". 045's Proof
  2 has them on coins for the next eight hours too.
- **A tool is a worker's last need**: rule `need-cons` (030's (1b), "consumables or a tool"), after `market`,
  `cook`, `fed`, `train` and `need`. Alex, 11-24 and again 11-28: the simple tools that speed gathering are made
  first.
- **A tool asks the skill only, not the character's level.** `items.json`: gold_pickaxe's one condition is
  `mining_level > 29` (a gold sword's is `level > 29`). The board agrees: 29 of 108 character-days with a gold
  pickaxe are below combat 30 (Pischke's Thurolf at combat 1, mining 50; krolov's Karina at combat 15, mining 31); a
  gold axe 28 of 66; a mithril axe at combat 1. `canEquip` already reads it so; the season plan's sentence to the
  contrary is the chat's to correct (done with this task).

## A. The tool chosen
1. Of the tools a lane's holder can equip that improve on the tool held and pay (`G ≤ H0 − H1`, as today), the
   lane's need is **the one that saves the most hours after its own cost: the largest `(H0 − H1) − G`**; ties to the
   larger cut, then the code. 027c's "the lowest level; the next tier once that one is held" ends: a tier is skipped
   when a higher one nets more (the gold pickaxe from the bank against a steel one short of coins), and the lower
   one is still taken when the higher is far (a crafter's level road is in its `G`).
2. A tool held is replaced by the next one by the same rule (Second's steel axe by the gold axe).
3. Nothing else of work (c) changes: one need a lane, for its one holder; its score among the tools is 027d's
   payback.

## B. Tools first
1. A lane holder's tool — the piece's craft and every leaf of its chain (a material, a purchase, its coins, a kill
   its holder is admitted to) — is a worker's rule of its own, `tool`, **after `cook` and before `fed`**; the
   fighters keep their rules (a fighter fights for XP: 033, 035). Rule `need-cons` keeps the consumables only.
2. The weaponcrafter crafts a tool whose bill the bank covers as its next step.
3. In the report: on the live state, the hours each worker's `tool` rule takes before its first `fed` step.

## C. Coins
`COIN_FLOOR` 50 → 5 (a cancel a character). Say what the bank's coins then cover of the open demand (the steel
fishing rod's crystals, the satchels' jasper) and whether any `src:tasks_coin` step is left.

## D. The lanes' table (in the report, from the live state)
For mining, woodcutting, fishing and alchemy: the holder and its level, the tool held, the tool chosen with its
`G`, `H0 − H1` and what the bank lacks for it, and the tool after that one.

## Proof
1. Checks, red first:
   - weaponcrafting 30, the bank holding a gold pickaxe's bill, the steel one short of coins: the need is the gold
     pickaxe, the weaponcrafter's next step crafts it, and the holder's next mining step wears it;
   - the same with weaponcrafting 25: the steel pickaxe (the gold one's `G` holds the level road);
   - a holder at combat 27 and mining 37 is given a gold pickaxe (no character-level gate);
   - a steel axe held and a gold axe's bill in the bank: the gold axe is the need;
   - a worker with a tool's leaf and a `fed` candidate takes the leaf; with a `cook` step, the cook step;
   - 80 coins in the bank and 2 astralyte crystals asked: the purchase is planned and no `src:tasks_coin` step;
     at 5 coins none is spent.
   `check-tools`' "steel before gold" case is rewritten to A.1.
2. The newest live state on a zero-call service with `stage.json`: the first three steps of each of the five; when
   the gold pickaxe, the gold axe and the steel fishing rod are made and by whom.
3. The gate: `npm run typecheck`, `npm run check`, the build into a temp directory. No road.
4. `CLAUDE.md` follows. Commits, staged by path, pushed to `origin/rework`: `Rework notes` if the notes differ from
   `HEAD`, then `046: tools first, the tool that saves most, coins off the floor` (yours, this file).

## Rules
- Only `G:\alex\projects\artifactsmmo\` is changed; scratch in `D:\Temp`. The live service keeps running: no start,
  stop or restart, no build into `dist/`; no request to the game (its public documentation may be read); nothing you
  run writes under `logs/`.
- No new dependencies; no new constants (`COIN_FLOOR`'s value is this task's). Do not edit `docs/rework.md`,
  `docs/season-plan.md` or `stage.json`.
- If the whole is more than one task: A and C first, and say that B is left.
- Everything you write is in English.

## Report
`tasks/046-tools-first.report.md`, **at most 35 lines**: Summary (Proof 2 first; B.3's hours, C's coins, D's table;
what is committed; the gate's line) · Decisions for Alex · How Alex verifies · Files.
