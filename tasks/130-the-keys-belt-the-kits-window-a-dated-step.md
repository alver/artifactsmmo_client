# 130 — The Sun's keys by the hour: the belt's potion, the kit's window, a dated step against an event

**Three small changes after 129 (the `fleet` copy runs one task at a time). A decides whether the fleet enters the Sun's
window of Fri 12-25 21:00 UTC and what every later window costs: A first, and if the time is short A lands alone, B and C
said as left. A cap: three hours of work; what turns out bigger than it reads here is left out and said. An engine change:
a restart (Alex's), not inside 20:30–22:30 UTC.**

Read first: `tasks/128-the-sun-the-key-the-search.report.md` (B, Say 2–4); `docs/arch/planner/food.md` ("A kill's belt",
`keptBelt`, the cook ahead), `docs/arch/planner/party.md` ("The raid's kit", `raidStock`), `docs/arch/planner/needs.md`
(the raid's way in and kit, `keys`), `docs/arch/planner/events.md` (a spawn's verdict, its members),
`docs/arch/planner/order.md` (a capped fighter's rules `event` and `kit`).

## Why
- **A window's entry is 3 Sonnengott Keys** (one a member; 6 wanted with the ways back), 1 in 40 a Baby Red Dragon kill:
  120 kills a window at least, three windows a week, about eleven windows to king_of_the_sun (below).
- **128 measured the kill** (Say 3): Fifth on Fire Res 99.5%, 1.01 Fire Res a win, **66 s a kill**; on its copy (9 Maple Sap
  banked) the keys' belt was Fire Res ×98.
- **Live it is Small Health.** 12-24 15:00 UTC the raid's own Fire Res took the sap banked (18 brewed); at 15:05 the belt
  was laid up as "Small Health Potion ×72 … 21 held of 93 (the keys' belt 93)". Fifth's step since
  (`logs/journal/2026-12-24.jsonl`, 16:52 UTC): "the kit's kill: supply: Sonnengott Key: 240 actions short … 0 held of
  6 … 4 kills now (0.1 h) with 34 Small Health Potion and 115 Cooked Chicken from the bank; the bag caps it at 4 kills
  (23.82 Cooked Chicken a kill, 116 is half of 233) … **wins 86% of fights, 427 s a win**". Its first trip, 15:13–15:25
  UTC: 4 fights, 2 lost (the `loss` records: p 0.853 and 0.848, 32 turns, 6 Small Health drunk).
- **The bill.** On Small Health a window's entry is ~14 h of Fifth (42 h a week); on Fire Res 2.2 h of Fifth and 60 Maple
  Sap. The sap is a woodcutter's: Second, 12-24 08:56 UTC, 80 maple gathers in 1,600 s gave 11 — about 3 h for 60.
  Nothing of it is on sale (`logs/market/2026-12-24.jsonl`: no Maple Sap, no Fire Res, no key).
- **Where the sap went**: the cook ahead made Maple Syrup of it (12-21 and 12-22: 424 sap gathered, 446 syrups cooked;
  none banked 12-24 00:00). Since 12-24 17:00 UTC `stage.json`'s `noCookAhead` names maple_syrup. A day of maple gave 470
  sap (12-10, 12-12). Nobody gathers it for the belt: 128's Say 3, "where Maple Sap runs out, the solver prefers Small
  Health", and `keptBelt` keeps a belt begun unless another is "ready sooner".
- **The kit is sized for 33 fights** (`raidStock`: none on record). The Sun's instance of 12-23 lasted **27 min 06 s** (the
  `raid` status record: start 21:00:00, end 21:27:06, total 2,000,000); 12-14's 64 min (114). At about 3 min a fight (the
  board's trios: 18–22 in the first hour) that is ~9 fights. The kit asks "Enhanced Health Splash Potion ×649 … 45 held of
  694 (a window of 33 fights)": Second gathers 820 coconuts for it since 16:00 UTC (221 a trip of 1.4 h, 2,000 gold a round
  trip), while its Lava Fish is behind the Sun's door and cut while the keys just pay — coconuts for a potion that cannot
  be brewed before the window, and Second is the one that gathers the sap.
- **An event took the keys' hours.** 12-24 15:25–16:29 UTC the corrupted owlbear and 16:28–17:15 the corrupted ogre: "First,
  Fifth, Fourth: fight until the event ends — demand: 496 Corrupted Gem for corruption_eradicator (16533 kills)". The gem is
  1 in 50 at the owlbear, 1 in 75 at the ogre (1 in 5 at the grimlet, 1–3). First's hour (3,672 s) gave 2 gems, Fifth's
  (3,772 s) none, Fourth's 22 min (rest 544 s of 1,331) none. Fifth's keys, dated to a window 29 h away with 0 of 6 held,
  stood both hours. The spawns come 0.85 and 0.81 times a day.

## Where this starts
The top of `origin/rework` after 129 (`8e99888`) — name it.

## The change
- **A. The keys' belt.** First the cause in a line or two: why `standPlan` and `keptBelt` gave Small Health live (the sap
  out; "ready sooner"; what the solver prices). Then:
  - A kill's belt whose asks are a count of kills (the raid's keys short × 40; a listed piece's leaves) is the candidate
    that brings those kills soonest: the making hours of what it lacks — its leaves at their rates, by who gathers them —
    plus the kills at the step's seconds a win with its losses and its trips. Not the one whose potions are in the bank now.
  - Its leaves are asked as the belt's (128 B: the keys' belt is the Sun's kit): the Maple Sap of the keys' Fire Res is
    gathered by a woodcutter ahead of the kit's leaves the window cannot use (B), and the brewer brews it as it comes in.
  - A belt begun gives way where the other brings the asks' kills sooner by more than its own making; nothing held is thrown
    away (the Small Health stays for the belts that drink it). Say the rule in `food.md` in place of "ready sooner".
  - If the dragon's step is held at "4 kills a trip" by the half bag, its take is a stay's (129 B, `foodRoom`) — say the
    kills a trip before and after.
  - Say, on the copy: the hours to 3 keys and to 6 by each belt (Fifth's, the woodcutter's, the brewer's), the Maple Sap
    gathers, and whether 3 keys are in hand by 12-25 20:30 UTC from the hour this goes live.
- **B. The kit's window.** With no played window on record, `raidStock` reads the raid's last instance (the read's start
  and end): its minutes ÷ the kit plan's minutes a fight × 1.5, inside today's 12 and 33; with windows on record, as today.
  A kit's potion one of whose leaves cannot be had before the window (cut by `keys`, no source in time) asks none of its
  other leaves for this window: the coconuts wait for the Lava Fish. Say the Sun's kit before and after.
- **C. A dated step against an event.** A member whose step is dated work — a raid's keys or kit inside `RAID_SOON_H` — is a
  spawn's member only where its dated need is still met after the stay: the hours left to the window less the stay cover
  what the need still asks, a margin kept. Else the verdict names it: "not: Fifth — the Sun's keys (0 of 6, the window in
  29 h)". The others go as today. No new machinery beyond that clause.
  - Say only, change nothing: the hero-hours the corrupted owlbear and ogre took 12-20 → 12-24 and the gems they gave,
    beside a corrupted portal's hour; and what rule would keep a member whose hour there moves its demand by under a
    hundredth. The chat decides.

## Rules
- **No request to the game.** The live World from a copy of `.ammo/storage.db` and its `-wal` in `D:\Temp\ammo-130` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end. `stage.json` and the stored
  config are not edited.
- No whole-road run (no outlook, no `check -- planner`): the copy's decisions and the fake's hours are the proof.
- `alone`'s meaning stays: the listed potions and the small ones; `[]` none.
- The Fairy's raid and its kit move by nothing but B's size (say it if they do).

## Proof
1. `check-sun-keys`, new cases, red on the start: with no Maple Sap banked and 93 Small Health held, the keys' belt is Fire
   Res; a woodcutter's step reads the Maple Sap for the keys' belt; Fifth's step reads Fire Res and ~66 s a win.
2. A scenario on the fake (the dragon, the maple, the brewer): the hours to 3 keys from an empty bank, before and after.
3. The copy: the Sun's kit sized from 27 min; no coconut asked while the Lava Fish is cut.
4. The copy at 12-24 15:25 UTC (or a World made like it): the owlbear's verdict leaves Fifth on the keys; an efreet portal's
   takes it only where the keys still come in time.
5. `s9-decisions --compare`: say what moved and why. The gate: `npm run check`.

## The report
`tasks/130-the-keys-belt-the-kits-window-a-dated-step.report.md`, its row in `docs/tasks.md`: the cause in a line; the
Say lines; what was left out; whether a restart is needed; the lines for the chat (a stage line this needs, if any).
