# 131 — The dragon's kill waits on a full belt

**A repair of 130 A, small: the keys' kill stands for hours at a time with its Fire Res in the bank, and the keys it brings
go on Lava Fish trips (D). A cap: two hours; the cause first, the smallest change that removes it. An engine change: a
restart (Alex's), not inside 20:30–22:30 UTC. A window's entry spends 3 keys, three windows a week: every week it stands
is a window's keys left to luck.**

Read first: `tasks/130-the-keys-belt-the-kits-window-a-dated-step.report.md` (A, "Answered": the keys wait while the belt
is short, `CUTS.belt`); `docs/arch/planner/food.md` ("A kill's belt": its stock, `belt.count`, the kill);
`docs/arch/planner/needs.md` (the raid's way in and kit).

## Why
All of it from `logs/journal/2026-12-25.jsonl`, run `iw1t` (`0f79c51`, 130 live since 12-24 21:18 UTC):
- 00:07 UTC the belt was laid up: 111 Fire Res banked ("… 75 held of 111 (a window of 12 fights: the last instance 27 min
  at 3.5 min a fight; the keys' belt 99)", 36 brewed).
- 02:57 Fifth, rule `kit`: "the kit's kill: supply: Sonnengott Key: 160 actions short … 2 held of 6 … 11 kills now (0.2 h)
  with 14 Fire Res Potion and 225 Cooked Chicken from the bank; the bag caps it at 11 kills … wins 100% of fights, 66 s a
  win". Ended 03:12: 11 fights, 11 won, 949 s with the trip, 11 Fire Res drunk, 1 key. **130 A works for a trip.**
- 03:12 Fifth, rule `task`: "the Baby Red Dragon's kill waits for its belt: Fire Res Potion 88 of 99, brewed by Third (3
  Sonnengott Key for the god of the sun's way in)". 88 potions held, a trip drinks 11, and the kill waited 71 minutes for
  the brewer's 12 (04:23–04:26: "Fire Res Potion: 12 short … ×11 … 100 held of 111").
- **From 04:26 the bank holds 112 Fire Res and the kill still waits**: Fifth's steps of 04:28, 04:38, 04:47, 05:06, 05:24,
  05:38 and 07:38 are all its monsters task, each why with "the Baby Red Dragon's kill waits for its belt: Fire Res Potion
  100 of 96" (or "100 of 97"); First's whys say the same. No Fire Res and no Maple Sap is asked any more (Third is on the
  island for master_alchemist, Second on items tasks), so nothing will change the count: the kill waits on a belt that its
  own why counts as full.
- Not the brake: Fifth's block `kill:baby_red_dragon@Fifth` (to 12-25 17:28 UTC, "forecast 81%, won 0 of 3") was written
  for the Small Health set of 12-24 17:22; the 02:57 trip ran under it on the Moonlight Staff's set, and Fifth has worn
  that staff ever since. Maple Sap is banked (about 36: Second's fallback gathered 42 in the night).
- The bill of the night: three hours of a full belt are ~130 kills at 85 s, three keys on average.
- **The day after (added 12-25 19:50 UTC): it comes and goes.** 09:17 Fifth went again on the same counts it had waited on
  at 07:38 (11 kills, 11 won, no key); 10:33–13:26 it waited with 111 banked ("109 held of 111" brewed up at 10:30); 15:04
  Second, "worker, at the cap: the kit's kill", took 95 Fire Res for 77 kills (77 won, 135 s a win, resting: the cooked
  food is the fighters') and brought 4 keys by 18:06. 6 keys are held for Friday's window (one went on Third's Lava Fish
  trip). So the question is also who the hunter is on a pass and whose count the wait reads.

- **The keys go on fish (added 12-26 09:30 UTC).** Third's trips behind the Sun's door for the Lava Fish of the kit's
  Enhanced Health Splash spent a key each: 12-25 16:43 (60 fish), 21:46 (82), 12-26 01:03 (51) and 08:54 — **a key for 3
  fish** ("Lava Fish: 3.0 actions short for the raid's kit: Enhanced Health Splash Potion ×250 … 110 held of 360"). Four
  keys in 16 hours are 160 dragon kills. The window of 12-25 drank 53 of that potion; the kit's ask read 191, 276, 366,
  377 and 360 through the day. At 09:20 UTC 0 or 1 key is held for Mon 12-28 (3 an entry, 5 with two parties, task 132).

## Where this starts
The top of `origin/rework` after 130 (`0f79c51`) — name it.

## The change
- **A. The cause**, in a line or two: which count `CUTS.belt` reads against which want when the why prints "100 of 96"
  (the stock's want with its `MARGIN`, a chunk's kills, the stack, the raid's window kept twice, the asks of the pass
  before?), and why the kit's ask for Fire Res is closed at the same moment. The two must read one number: while the kill
  waits for N more, N more are asked; when nothing is asked, the kill goes.
- **B. A trip's worth is enough.** The kill is a candidate while the belt's held covers the trip it would take (its kills
  the bag carries × its units a win): it does not stand for the brewer's top-up with 88 potions in the bank. The belt's
  want stays what the brewer fills beside the kills (130 A's making runs beside them).
- **C. The why says what it waits for**: the number it lacks and who brings it ("waits for 9 more Fire Res Potion (100 of
  109), brewed by Third"), never a count that reads as full.
- **D. A trip behind the door is worth its key.** A leaf behind a way that costs a key (the Lava Fish) is gathered only
  while the keys held after the trip still cover the next window's entry for every member (the entry, not the ways back),
  and only for a bagful or the ask's whole — never a trip for a handful. Say why the kit's ask for that potion swings
  between 191 and 377 while a window drinks 53, and size it by what the windows on record drank (×1.5).
- Nothing else of 130 moves: the belt's choice by the hours, the stay, the kit's window, the dated step.

## Rules
- **No request to the game.** The live World from a copy of `.ammo/storage.db` and its `-wal` in `D:\Temp\ammo-131` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end. `stage.json` and the stored
  config are not edited.
- No whole-road run (no outlook, no `check -- planner`).
- The Dusk Beetle's and the Sandwarden's belts follow the same rule; say what moves for them (the Sandwarden's kill reads
  "waits for its belt: Greater Health Potion 4 of 84" at 07:38 UTC — a real short, it stays a wait).

## Proof
0. `check-sun-keys`, D's cases, red on the start: 1 key held, 3 an entry — no Lava Fish trip; 6 held and 3 fish short — no
   trip; 6 held and a bagful short — the trip, 5 left.
1. `check-sun-keys`, a new case, red on the start: the copy's World (or one made like 12-25 07:38 UTC: 112 Fire Res banked,
   the window's 12 kept, 3 keys held of 6, Fifth free) — Fifth's chosen step is the kit's kill, 11 kills, Fire Res.
2. The same World with 100 Fire Res banked (88 above the window): the kill goes for a trip and Third's brew is asked beside
   it; with 20 banked (8 above the window) it waits and the why names what it lacks.
3. `check-kill-belt`, `check-farm-raw`: green, or say what moved and why. The gate: `npm run check`.

## Say
- The cause in a line; on the copy, the hours to the 3 keys short from the hour this goes live (Fifth's, the brewer's, the
  woodcutter's), and the keys expected in hand by Mon 12-28 20:30 UTC.
- What else waits on a belt that its why counts as full, if anything (the journal of 12-24 21:18 UTC on).

## The report
`tasks/131-the-dragons-kill-waits-on-a-full-belt.report.md`, its row in `docs/tasks.md`: the cause; the Say lines; whether
a restart is needed; a stage line this needs, if any.
