# 098 — A party's bag is counted in the set it fights in: report

## Summary
- From `23dcbac` (097). **A, B and C built. Restart needed: yes — on 12-09, at the latest before 12-10 20:30 UTC, not inside the raid's window.** No game request; the storage copies (`D:\Temp\098`, newest log lines 09:53 and 10:02 UTC 12-09) are deleted.
- **A** `party.ts bagIn`: a member's bag as it stands, less the `inventory_space` it wears in the slots the plan fills, plus the plan's there. The raid's `foodOf`, its `while`, its line and the boss party's food read it.
- **B** `queue.ts`, the reset's take: the toll first (a teleport, a key, a carried item — the existing `eaten` tells them apart), then potions and food; each withdrawal leaves a unit of the bag free. `runParty`'s full-bag end is untouched.
- **C** `runParty`'s end line goes to every member's log; `planner.ts partyEnd` reads it as `skipReason` reads a skip: the `end` record's why (a `done` one's too) and an empty end's block, "ended empty: Fourth's bag is full". Blocks and strikes as before.
- **Red on `23dcbac`** (`D:\Temp\098\red-*.txt`), each 12-08 again: `check-party` 6 — "11 fights (Fourth: 102 worn + 202 in a bag of 207)", take 302; `raid-bag` — withdrew 182 splash, put them back, the party ended; `raid-reason` — three bare "ended empty". **Green:** 6 — 10 fights, "102 worn + 175 in a bag of 182"; 7 (no obsidian piece) — as on `23dcbac`; 8 (already in the set) — 6's numbers; `raid-bag` — Enchanted Potion ×2, then splash ×179 (181 of 182 held), walks in, four fights; `raid-reason` — `end` and block "ended empty: the raid's purse is spent: …", the third strike's too.
- **Live lines** (zero-call services, the stored config and kept plan, the raid's read opening in 10 min; `23dcbac` beside this task's, Fourth as he stands and in his mining set — no "no step", no "uncaught"): **the four are the same.** First, Fifth, Fourth; 11 fights; "the bags carry 11 fights (First: 101 worn + 196 in a bag of 213)".
  - First: Bloodblade, Mithril Shield, Jester Hat, Cultist Cloak, Mithril Platelegs, Cultist Boots, Emerald Ring ×2, Amulet of the Grand Master, aura rune; take splash 296, Greater Health 1, Enchanted 2.
  - Fifth: Mithril Sword, Slime Shield, **Obsidian Helmet**, Snakeskin Armor, Gold Platelegs, Gold Boots, Mithril Ring, Royal Skeleton Ring, Amulet of the Grand Master, healing rune; take Health Boost 14, Air Res 14, Maple Syrup 22, Enchanted 2.
  - Fourth: **Obsidian Battleaxe**, Goblin Guard Shield, Gold Helm, Stormforged Armor, Gold Platelegs, Gold Boots, Ring of the Adept, Royal Skeleton Ring, Masterful Necklace, aura rune; take splash 167, Greater Health 3, Enchanted 2.
  - Why the same: the plan kept since 09:25Z gives the splash to First (22.4 a fight), whose set cuts no bag; Fourth drinks 12.6, so 67 ride in his 182 and his bag binds nothing. **No Fourth "in a bag of" line today**: the line names the member whose bag binds.
- **Gate:** `npm run typecheck` clean; `npm run check` whole on the final code: **214 checks: 214 ok, 0 known defects reproduced, 0 failed — 536.7 s**, none killed by the backstop; `check-docs` green (`party.md` 29,999 of 30,000). No page change, no build.

## Decisions for Alex
- None. To know: the plan of the pull may differ again (12-08's was re-kept at 20:25); A and B hold for any of them.

## How Alex verifies
- After the restart nothing shows until the pull. 12-10 20:45 UTC, the raid's step: "the bags carry N fights (<member>: … in a bag of …)" — First "of 213" on today's plan, Fourth "of 182" if the splash is his again — then fights. Afterwards the journal's `raid` record of the window with `fights` above 0; an end with a reason now reads "ended empty: <reason>" (the chat reads it on 12-14).

## Files
`src/plan/planner/party.ts`, `src/state/queue.ts`, `src/state/planner.ts`; `scripts/check-party.mts`, `scripts/scenarios/raid-bag.mts`, `raid-reason.mts` (new);
`docs/arch/planner/party.md`, `core.md`, `docs/arch/runner.md`, `checks-party.md`, `checks.md`, `docs/journal.md`, `docs/tasks.md`.
