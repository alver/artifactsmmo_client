# 128 — The Sun: the key as the way in, the raid's search, the shield

**Bound to a calendar: the Sun's next windows are Mon 12-28, Wed 12-30, Fri 01-01, 21:00 UTC. Live (landed, restarted by
Alex) before 12-28 20:30 UTC, the keys banked. A and B are the must; C only if the Sun's plan on the copy is under the floor;
what turns out bigger than it reads here is left out and said. An engine change: a restart (Alex's), not inside 20:30–22:30
UTC of a raid's night (the Fairy: Tue, Thu, Sat, Sun; the Sun: Mon, Wed, Fri).**

Read first: `docs/strategy/achievements-210.md` (the whole road; this is its item 2); `docs/arch/planner/party.md` (the
raid, its kit, its kept plan, the runner; "An entry's keys"), `docs/arch/planner/money.md` ("Conditions as the game gives
them", "A tolled step", an item's way in), `docs/arch/planner/needs.md` (the raid's way in, the raid's kit),
`docs/arch/planner/events.md` ("A monster always up has its stock too"), `docs/arch/planner/food.md` ("A kill's belt");
`tasks/114-god-of-the-sun.report.md` (E: what the engine lacks) and `docs/strategy/114/` (`kit.mts`: the slot search;
`calib.md`: the shield).

## Why
- **king_of_the_sun (5) and ultimate_rune (4) are the only open achievements on a calendar of three windows a week**: 100
  won fights and 150 Sonnengott Coins (one a 10,000 damage, 25 a window at most). The board's windows (the watch's reads of
  `combat_kill:sonnengott`): Turbofish 18 wins on 12-21 and 17 on 12-23, Fox___ 17–24, aropan 26, 15, 3, 4, hunter2 7–9. At
  best 6 windows — from 12-28 that is 01-08 — and every window missed is 2–3 days on the season's last achievement.
- **114 E's list still stands**: nothing asks for `sonnengott_key` (`train.ts raidWayParents` covers teleport items only);
  a loss's way back is a teleport only, so a loss with no key ends the step; `raidPlan` gave 28.7% where the slot search over
  the pool found 92.7%; `effects.ts` halves every hit of the Sun's shield (damage, XP and coins at 0.55 of the board's).
- **The World moved since 114 (12-16)**: Fourth is 50; four Fire Shields, two Adamantite Boots, an Adamantite Sword, a
  Moonlight Staff (two more asked: the Sun's res to water is −20), a Heart Amulet, two New Year's Stars, both aura runes.
- **A key is a kill's drop** (Baby Red Dragon 1 in 40, always up south of the gate; Red Dragon 1 in 40 at its spawn): in
  114's sets ~440 Greater Health a key. The algae bounds the potions now (2,463 banked; `achievements-210.md` 2.4), so the
  keys' kills are bounded by the keys short and fought in the set that drinks least.

## Where this starts
The top of `origin/rework` — name it (the live run `rkcf`, `f2d46b8`, up 12-23 16:27 UTC). The live folder's open files are
the planning chat's (this task, 129's, `docs/state.md`, `docs/strategy/achievements-210.md`, perhaps `stage.json`): the
`task` skill commits them as `Rework notes`.

## The change
- **A. The key as a raid's way in and back.** A raid whose tiles stand behind a transition that costs an item (the Sun:
  `sonnengott_key`, one a character an entry) is entered by it as a boss's room is (`party.md`, "An entry's keys"): the
  entry's keys counted together against the bank's (`available`) and the members' bags; each member's take holds its
  entry's key and its ways back — the window's expected losses at p, as the Enchanted Potion's are counted — as the toll's
  keys, no gold; short of an entry the raid waits and says it ("… waits: 3 Sonnengott Key an entry, 1 held"). The runner: a
  loss wakes at (0, 0); a member with a key in its bag walks in again, else takes one from the bank; none there: the step
  ends for all, no block. The Fairy's way (the potion, the fare) is untouched. `raidEntry` counts the key in the window's
  `ways`.
- **B. The keys are sourced, a window ahead and no further.** While a listed raid's way in is a key and the fleet holds
  fewer than its next window asks (the entry and the expected ways back at the plan's p; say the number — 114 counted 3.8–6.8)
  the short keys are a need shaped as the raid's way in is (`needs.md`): its leaf the kill of the monster that drops the
  key, a capped fighter's rule `kit`, dated as the raid's kit (`RAID_SOON_H`); fought alone in what `stage.json`'s `alone`
  names for that monster, its belt a kill's belt. No kill is asked past the keys short (expectation: 40 a key); a key that
  drops elsewhere (the Red Dragon's spawn) counts. The harvest's drops are not asked here.
- **C. The raid's search — only if needed.** First say, on the copy, what `raidParty` gives today for `god_of_the_sun`
  (First + Fifth + Fourth; and with Second in Fourth's place): p, its `from`. At the floor: C is not done. Under it:
  `raidPlan`'s crossing looks past the candidates' own pieces — the slot search over the whole held pool that
  `docs/strategy/114/kit.mts` runs from the engine's answers becomes one more source of candidates (`PartyPlan.from`: "the
  pool search"), rolled and gated as the others. It never runs on a live decision's path uncapped (126: a cold `partyWants`
  blocked the event loop 28–44 s): once a raid a World, on the five-minute tick, kept as the kept plan is; name its seconds.
- **D. The Sun's shield as the game states it** (`public/data/effects.json`, `sun_shield`: "The first hit the monster takes
  each turn is reduced by {value}%"): `effects.ts` halves the first hit of a round, not every hit; pinned in
  `check-effects`; the damage, the XP and the coins follow (`calib.md`: within 3–10% of the board's).
- **E. Two raids listed.** On the fake, a stage with `party.raids` of both plays each its own night (they never share one):
  the kit's potions per raid (`kitPotions`, `raidStock`), `raidKept`'s sum. The Fire Shield is no raid piece any more (four
  held, on `pieces`). Repair only what breaks.

## Say, on a copy of the live World
1. The Sun's plan in what is held: the members, p, the damage a won fight (the board's reading after D), the potions a
   fight, who falls; the same with a second and a third Moonlight Staff banked.
2. A window's kit against the stock: Health Splash, Greater Health, Health Boost, Fire Res — held, short, and the leaves
   short (the algae and the glowstem by name).
3. The keys a window; the dragon's fight for First, Fifth and the Moonlight Staff's wearer on `alone.baby_red_dragon` as
   written below: p, the potions a win, the seconds a kill — and the same with `[]` (no potion at all).
4. The first twelve hours after the lines below, on the forward model or by `decide()` on the copy: who goes for keys, how
   many kills, what the others do.

## The lines the chat will write once this is live (not edited here)
```json
{"party": {"raids": ["enchanted_fairy", "god_of_the_sun"]},
 "achievements": ["king_of_the_sun", "ultimate_rune"], "pieces": ["powerful_rune"],
 "alone": {"baby_red_dragon": ["health_boost_potion"]}}
```
(`alone` is written whole by the chat; the Powerful Rune is the Sorceress's trade, 150 Sonnengott Coins, as the Enchanted
Rune is the Beastmaster's.) Say what these lines must be instead where your numbers differ — the potions the dragon's belt
needs above all.

## Rules
- **No request to the game.** The live World from a copy of `.ammo/storage.db` and its `-wal` in `D:\Temp\ammo-128` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end. `stage.json` and the stored
  config are not edited.
- The live service is not stopped, restarted or debugged; nothing of a test uses port 5173.
- **No whole-road run.** A hunt for a cause gets two hours, then it is left and said.
- Not here: the boss's search for the Empress (task 130 takes C's piece), the fennecs behind the gate (131),
  draconic_harvest, the items tasks and the food (129).

## The proof
1. A scenario on the fake, red before: a raid behind a key — three keys banked, the party enters, loses once, goes in again on
   keys from the bag and the bank, and with none left the step ends for all with no block; no gold moves.
2. A scenario, red before: a listed key raid with one key held — a capped fighter's `kit` kill at the dropper, on its belt,
   ending when the window's keys are held; with the raid off the list, no such kill.
3. `check-effects`: the Sun's shield, the first hit of a round. C, if done: the copy's plan at the floor, its seconds.
4. `s9-decisions.mts --compare`: no row moves but D's, named.
5. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `party.md`, `money.md`, `needs.md`,
   `fight.md` where they change; `check-docs` green.
6. Commits, staged by path: `Rework notes`, `128: the Sun — the key, the keys' kills, the shield`; `npm run land`.

## Report
`tasks/128-the-sun-the-key-the-search.report.md`, **at most 30 lines**: Summary (A, B; C done or not and why; D's numbers;
the four "Say"; **restart needed: yes — Ctrl+C, then Enter in the console; not inside 20:30–22:30 UTC**) · the stage's lines
as they should be · Decisions for Alex (none is expected) · How Alex verifies · Files. Its row in `docs/tasks.md`; the Run
line.
