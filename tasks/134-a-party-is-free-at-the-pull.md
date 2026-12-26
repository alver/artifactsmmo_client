# 134 — A party is free at the raid's pull

**The first window with two parties (the Fairy, 12-26 21:00 UTC) played as one: the second party's worker was inside a
craft's 15-minute cooldown when the pull came, reached the tile at 21:08:12, and the pool was empty at 21:08:15. This task
makes every member of a raid's parties free at the pull, and settles three things the day showed: the kit sized four times
a window, the split searched again and again, the Sun unknown for an hour after a boot. A cap: three hours — A first and
whole; what does not fit of B, C, D is said and left. An engine change: a restart (Alex's), not inside 20:30–22:30 UTC;
live before 19:00 UTC it serves the Fairy of 12-27.**

Read first: `docs/arch/planner/raid.md` (the pull, `PULL_SEC`, the kit's worth, the raid's parties),
`docs/arch/planner/core.md` (blocks and strikes), `docs/arch/runner.md` (a craft's batch), `docs/arch/sync.md` (the raids'
read), `tasks/130-…report.md` (C, a dated step), `tasks/132-…report.md`.

## Why (`logs/journal/2026-12-26.jsonl`, `logs/raw/2026-12-26/15…21.log`, run `hg6e`)
- **The window.** 20:50:52 the pull: First + Second + Fourth and Fifth + Third. The trio was on the tile by 20:56 and won
  21:00:06, 21:03:05, 21:06:06 (the `raid` window record: 3 fights, 57,195 damage, 11 coins, 2 bags). Fifth was on the tile
  at 20:53:21 and waited: "the party: waiting for Third (craft Cooked Salmon)". Third had taken `mat:cooked_salmon@Third#1`
  (200 units) at 20:49:21; the step was dropped at 20:51:04 ("joins the party vs pixie"), but its one craft call's cooldown
  ran to 21:04:47. Then the reset (an unequip refused for HP, a 43 s rest), the tile at 21:08:12, Fifth's fight at
  21:08:15.281 → 567, the pool's end 21:08:15.350. Both steps "ended empty: the raid's window is over (567)" and were
  blocked 6 h (Fifth's with `strikes` 2). Five Enchanted Potions spent, two for nothing.
- **The pool** emptied at 21:08:15 on 12-24 and on 12-26 alike: a party plays three fights there (one every 180 s), no more.
  The queen stands at 62 of 75: six a window is three windows, three a window five.
- **The kit's worth.** `raidStock` is "× 1.5, at least 12": the Fairy's kit is asked for 12 fights a party, 24 with two
  parties, where 6 can be played — 21:17 "Greater Health Potion ×321 for the enchanted fairy — 383 held of 704 (a window
  of 12 fights: 4 the most of the last three)". For the kits on 12-26: First 868 chickens and 560 red slimes (2.6 h), Second
  1,054 chickens (1.8 h), Third 340 Greater Health brewed (the algae bounds them: 2,250 banked), all under rule `kit`,
  ahead of the tasks.
- **The split** was settled 18 times between 15:37 and 21:36 UTC, in seven compositions, after lines like "the raid's
  plan (enchanted_fairy, kept since 19:15Z) is dropped: Mithril Shield gone" (35 of them) — a piece a hero took for a
  task. The kit's asks moved with each (the Fairy's Greater Health wanted 199, 347, 201, 248, 363, 382, 704).
- **The boot's read.** 15:30:43 "raids: /raids/god_of_the_sun answered 429 — the last read kept"; read at 16:30:45 (12-24:
  the boot of 13:55, the read at 14:55). In that hour the status listed the Fairy alone, no split was searched for the Sun,
  and Third spent a Sonnengott Key on 9 Lava Fish (15:54:06 `src:lava_fish@Third#1`, the key 15:57:06) with 3 held and 6
  wanted. A boot inside the hour before a Sun window would miss it.

## Where this starts
The top of `origin/rework` (`b99e17a`, 133) — name it.

## The change
- **A. Free at the pull.** For every member of a party of the split in force (fighter or worker), a listed raid's pull
  (`next` less `PULL_SEC`) is a date: no action is started whose cooldown ends after it — a craft's batch is sized to end by
  it, a step that cannot is not taken, the member takes shorter work (130 C's dated step, if it serves). Say the longest
  cooldown one call can start today (200 Cooked Salmon: 946 s; 272 Cooked Porkchop: "0.4 h") and what bounds it now.
  The pull itself leaves the slowest member its reset and way (Third: 3 min 25 s from free to the tile, a rest in it); say
  whether `PULL_SEC` 10 minutes on a five-minute tick still does with two parties, and move it if not.
  A raid's step that ends because the window closed ("… is over (567)", the end passed) is no block and no strike.
- **B. The kit's worth is a window's.** No floor of 12: a party's worth is what its windows played × 1.5 (the Fairy 3 → 5,
  the Sun 6 → 9), none on record as today. Say what the two raids' kits ask before and after, in potions, algae and
  the hours of `kit` kills.
- **C. The split holds still.** A kept plan is not dropped for a piece a member of the fleet wears on another job (it is
  back at the reset; the search's content already reads "the fleet's gear wherever it is") — only for a piece that left the
  fleet. The split in force changes for one that plays more fights a window or when it no longer passes, never for a tie;
  the kit is asked for the split in force. Say how often it would have settled on 12-26.
- **D. The boot's read.** A raid's read that fails is read again within a minute (a few tries, then as today), and the
  reads of a boot do not answer each other's 429. Say whether the Sun was unknown to the planner in that hour, and what
  the last read kept is kept for.
- No request to the game beyond what the service already makes; no poll added.

## Rules
- **No request to the game.** If a live World is needed: a copy of `.ammo/storage.db` and its `-wal` in `D:\Temp\ammo-134`
  (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- No whole-road run (no outlook, no `check -- planner`). `decide()` stays pure on the World.

## Proof
1. A scenario on the fake, red on the start: two parties, a worker of the second with a 200-unit craft open to it ten
   minutes before the pull — its calls end by the pull, both parties are on the tile at the opening, both fight; a window
   that closes on a waiting party leaves no block.
2. `check-raid-parties` with cases for B (the worth by the record, no floor), C (a worn piece keeps the plan; a tie keeps
   the split) and D (a 429 at the boot, the read a minute later).
3. `check-farm`, `check-empress-farm`, the kit's and the keys' checks: green, or say what moved. `s9-decisions --compare`.
   The gate.

## The report
`tasks/134-a-party-is-free-at-the-pull.report.md`, its row in `docs/tasks.md`: what A changed and the longest cooldown a
member can now be in at the pull; B's before and after; C's count; D's answer; what was left; whether a restart is needed.
