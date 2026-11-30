# Rework — goal, decisions, state

The state of the rework, for a planning chat that starts fresh. Kept by the planning chat (Claude in the desktop
app, with Alex); Claude Code reads it when a task says so and does not edit it.

Last updated: 2026-11-30 — this note, "How we work" and the tasks' table (056, 057) only. **The state blocks below end
on the night of 11-28/29 (report 047b); 048 to 055 are not in this file: read `docs/season-plan.md` and their reports
in `tasks/`.** On 11-30 the project's instruction files were taken apart (task 056; Alex: Claude Code warned that
`CLAUDE.md` was over its limit): `CLAUDE.md` now holds the commands, the working rules, the rules of the code and a
map; `.claude/rules/` holds an area's musts, loaded with a file of that area; `docs/arch/` is the reference — what the
code does now, a file an area (its index: `docs/arch/README.md`; the two orders of rules, a fighter's and a worker's:
`docs/arch/planner/order.md`; the switches with their values: `docs/arch/planner/core.md`). `check-docs` in
`npm run check` holds their budgets and every file name and symbol they name. A task no longer says "`CLAUDE.md`
follows" ("How we work" below). Task 057 repaired what 056's reading of the code found: a failed read of the bank's
items at a sync no longer empties the bank, a 598 at the altar is any item's 598, the fighter's order on the page is
`rank`'s.

Earlier — 2026-11-27 (evening). **The approach changes (decision 89, Alex): levels first, by a plan written from
the top — `docs/season-plan.md`. Read that file before anything below; the queue below is frozen until the plan is
accepted and the engine is given its stages. Report 033 read and accepted the same evening: committed and
pushed on top of `05e15c4`, 126 checks ok, `TRAIN_HUNT` off; its report says that on the live state of 15:57 UTC no fighter takes a
training's kill. Its road: 71–98k combat XP a fighter a day with the bought weapons, 40 / 39 on day 3. Alex had restarted
on it at 16:06:30 UTC (run `zft3`). In play that claim did not hold: at 16:15:08 First was given a new King Slime step,
"fighter, a training's kill", 67 kills (1.5 h) for jewelrycrafting 26 → 27 — no worker is admitted against the King
Slime, so 027g's rule hands it to the fighter; 454 kills short, eight to ten fighter-hours a jewelry level. **Task 033b
is written (`tasks/033b-no-training-kill.md`): a fighter takes no training's kill; a restart after it. Task 034 is
written (`tasks/034-board-viewer.md`, Alex's idea of the same evening): a dataset derived from the raw board reads and a
page in the browser (everyone, an account over time, a level, two accounts side by side), with the season plan checked
against the whole data; it runs in a second Claude Code session, writes no git, needs no restart. The engine's task
(a stage's targets as data) waits for Alex's word on the plan. **Later the same evening: 033b accepted (`3188f48`,
restart at 16:50:27 UTC, run `wa8q`) and it leaked in play too — at 17:38:32 Fifth was given the King Slime again, now
"fighter, a need's kill … for jewelrycrafting 26 → 27 (Dreadful Amulet ×24)", 80 kills at 0 XP (the leaf also serves
an amulet for Fifth); First is on the Cyclops at 87% of its XP rate. Task 035 is written
(`tasks/035-no-xp-no-fight.md`): no third filter on a path but a guard on the outcome — a fighter never takes a fight
that gives it no XP; it also commits 034's files; a restart after it. Task 034 is done and read: the page is
`logs/board/view/index.html` (rebuilt after every board read), `logs/board/derived/summary.json` is the chat's one-file
view of the board; its check of the plan (26 lines: 7 differ) is worked into `docs/season-plan.md` — the floor 30k a
fighter a day is the board's fastest quarter, the target 60k is what First and Fifth made on 11-25 at the vampire
(26k on 11-26, 2–4k on 11-27); at 28–32 the weapon decides and the fastest wear old armour with wisdom, so no
level-30 helmet or legs are chased in stage 1; ShadyBliss is the fastest fleet now. **Alex accepted the plan (11-27, late evening) and
started 035. Task 036 is written (`tasks/036-stage.md`): the engine follows the stage — `stage.json` (written by the
chat: four stages from the plan) narrows what is asked: the crafts' numbers replace "fighters + 5", only the listed
pieces are gear needs, only the listed achievements are objectives, the gathering lanes get the stage's levels; a
training no longer rests on a kill no worker can make (033b's leftovers); a Stage card on the Roadmap and in
`status.json`; the file is re-read when it changes, with no restart — from then on the chat changes the strategy by
editing `stage.json`. It runs after 035 is read and the service restarted; a restart after it too.****

**State on 2026-11-28, evening (read `docs/season-plan.md` first; the tasks table below has every report's reading).**
The stage drives the fleet since 11-27 20:40 UTC; fighters First 37 and Fifth 35 fight alone at 75–95k XP a day; 46
points. Done on 11-28: 038 (food), 039 / 039b / 039c (the party: solver, needs, step), 042 in part (the party's kit
in the simulator and its table), 041 by the gold chat. **The party waits** (042's price: two aura runes, a level-30
set of 200–260 worker-hours, potions by the hour) — it returns for rosenblood at 45–50 and for the bosses' points at
the cap. **Alex, 11-28 evening: Second goes back to the workers; the bosses' achievements are taken later, without
XP; alchemy to 40; the target is the whole group at 50 in every category, then the achievements.** The board agrees
in part (the chat's count of the achievements' dates): the lich was first killed at 36–42 by the four accounts seen
doing it (ront_tv with five at 36, Steavi at 40, 35, 34, Trobyss at 42, 39, 38, _zero_ at 42, 41, 40) — they had
the kit; life_lover took Trobyss three more days and ended at an average of 41, where the lich pays nothing; Fox___
and hunter2 stand at the lich at 45–50 for its drops; and the leaders pull the rest up after the first reaches the
cap (Wudagem: 49, 46, 43, 41, 39 on 11-25, then 50, 50, 49, 47, 44 on 11-28, at rosenblood; uaprsf's last two 48 and
43 on 11-22, 50 by 11-28). **Written, to run in this order, a restart after each: 043 (Second a worker again;
alchemy a lane, brewed in bulk to the stage's number), 044 (a bag, the perfect pearl and the artifacts by the step,
wisdom on the XP pick). Then 045 (teleport potions, the offerings' misses, a craft step's walks) and the crafts in
batches for stage 3; 042's B and C wait with the party.** A second planning chat keeps gold and the bank (040, 041)
and the top-level `sell` / `cut` of `stage.json`; this chat edits only `stages` there.

**Later on 11-28: 043 and 044 are done and read** (043: Second a worker again, alchemy a lane held by Third — its
road has alchemy 40 on 11-29 06:00 UTC for one hour of Third's own work, First 40 on 11-29 and 42 on 11-30, Fifth
38 and 40; 044: a satchel for each of the five, the perfect pearl bought by Fifth and worn in a fight in the doll's
place, two backpacks for workers at the merchant's next visit; **its C, wisdom on the XP pick, is left as a task of
its own**). **A restart is due**: at 19:46 UTC the service still ran 039c's `8953554` (up since 16:53), Second still
fighting. The chat's answers to the reports' decisions: a bag ranks beside the food; the first pearl to Fifth; the
potions a party runs on are to be kept from fights alone (043's decision 1 — in 045). **Seen in play on 039c's
code, for the list**: with the level-30 pieces listed in stage 1, the fighters take a need's kill at the Imp for
obsidian at 42–72% of their best XP (Conjurer Skirt and Obsidian Helmet, 610–680 kills short each, chains of 209–218
h); by 19:18 UTC First had made 92k XP that day, Fifth 48k ("with 11 Apple Pie", 107 s a win). **Written: 045**
(`tasks/045-carries.md`: teleport potions, a craft step's walks, the offerings' misses, the party's potions kept).
After it: wisdom on the XP pick; the crafts in batches for stage 3; obsidian bought instead of farmed at half XP
(the gemstone merchant sells it at 350 — with the gold chat).

**Handed over on 11-28, 20:15 UTC: Alex takes 045 into a new chat.** The service runs `23a495e` (044's code, with
042 and 043 in it) since **20:09:31 UTC on 11-28, run `f9ro`**, 46 points. **For the new chat's first look, in the
journal of run `f9ro`**: Second's steps are a worker's again (woodcutting, weaponcrafting); Third holds alchemy and
it reaches 40 (043's road: about 06:00 UTC on 11-29); "worker, a bag" steps and a satchel worn by each of the
five; `plan Fifth: buys a perfect pearl` and the pearl in a fight's `wear` in the doll's place; no fighter's step
at 0 XP; each fighter's combat XP of the day against the plan's 30–60k (11-28 by 19:18 UTC: First 92k, Fifth 48k);
how many hours the fighters give to a need's kill at the Imp for obsidian and at what share of their best XP; the
nomadic merchant's next visit and the two backpacks for workers. The daily log is in `docs/season-plan.md`.

**From a side chat on 11-28, about 21:00 UTC (Alex: why is there still no gold pickaxe?) — written: 046**
(`tasks/046-tools-first.md`, to run on 045's commit; a restart after it). What the chat found in the journal of
11-28 and the code: Second holds weaponcrafting 30 since 02:56 and the bank covers a gold pickaxe and a gold axe
with no coin, but work (c) asks for the lowest tier first (027c's rule), so Fourth's need is the Steel Pickaxe; the
steel tools wait for coins while `COIN_FLOOR` keeps 50 of the bank's 85; the three workers gave 19.7 hours to
coin tasks that day; a tool is a worker's last rule (`need-cons`). **Alex: the simple tools that speed gathering are
made first.** 046: the lane's need is the tool with the largest `(H0 − H1) − G`; a worker's rule `tool` after `cook`
and before `fed`; `COIN_FLOOR` 5. **Corrected in `docs/season-plan.md`**: a tool asks its skill's level only, not
the character's (`items.json`; the board has gold pickaxes at combat 1 to 29) — a worker's combat is not worth 30
or 40 for the tools. Seen on the way: 045's report has `GATE_LINE` where the gate's line should be.

**045's chat, 11-28 about 22:00 UTC — report 045 read and accepted in part.** `4c9f3b6` (21:00 UTC) on
`origin/rework`, 046's `4fa5579` on top of it; 141/141 (the gate's line is in the report now). **Built: B** (a craft
step's walks once a bagful: 78 planks 532 → 1,242 s against 1,022 measured, 42 steel bars 322 → 546 s), **C** (an
offering left open is tried again that day once its item is banked, at most once an hour a character; the alchemy
offerings' 40 Minor Health Potions are the alchemy holder's need, rule `fed`, "worker, the day's offerings"), **D**
(the party's fight potions are not taken by a fight alone; `potions` in `stage.json`). **Left: A, the teleport
potions** (only read: recall_potion to the spawn, forest_bank_potion to (7, 13), both brewed 2 a run; A.4 not
measured). **Alex restarted at 21:52:30 UTC, run `tckd`, on `4fa5579`: 045 and 046 went live together.** Seen in
play: at the boot Third, Fourth and Fifth were given "offering tried again: combat — its item is in the bank" and
all three combat offerings were done by 21:54:08 (11 of the day's 15); the four alchemy ones wait for Third's brew
(Third was still on a re-attached coin task at 22:04; Fourth's and Fifth's next retry not before 22:52). B and D
not seen in play yet. **The chat added `potions` (the nine) and `aboutPotions` to `stage.json`** — the same nine the
engine used without the field. **The chat's proposals, waiting for Alex's word:** A is postponed (art_of_teleportation
asks 100 uses each of four potions — recall, forest bank, enchanted, sandwhisper — so its 2 points are far, and the
seconds saved were never measured); no reserve of the Minor Health Potions between the brew and the retry (a miss
costs a six-minute brew an hour later).

**Found on the way, the same evening: the kitchen is blocked by restarts.** Third's `mat:cooked_trout` was ended as
"stalled: its counter still for 20 min of running" at 13:31 and at 20:24 UTC, each time minutes after a boot: one
craft call makes a bagful of 154 trout with a cooldown of 693 s, the bagful in flight at a restart does not move
the counter, and two cycles pass the 20 minutes whenever the restart falls. Blocked 13:31–19:31 and 20:24–02:24
(11-29); the cooked trout ran out at about 21:36 and Fifth's fights went from one every 50 s to one every 90–120 s.
The block lives in the service's storage and is not lifted by hand. **Written: 047 — Alex, 22:08 UTC: yes, this
is critical; to run now** (`tasks/047-no-stall.md`: a restart is not standing still, the bound knows the step's longest call, a standing
"stalled:" block on a craft step is dropped at boot with its strikes — `mat:cooked_trout` stands at two, a third
would end the cooking for the whole fleet until the UTC midnight; a restart after it). Until it is in: no restart
while Third's step is "Craft … Cooked Trout". **The day by the journal's finished steps (a floor: a step cut by one
of the day's six restarts counts only its last run):** First 34 → 37 (levels at 02:07, 06:42, 10:33, 19:00), Fifth
33 → 35 (04:43, 12:40, 20:11); stage 2 since 20:11:32; no fighter's kill step at 0 XP; at the Imp for obsidian
14:28–18:53 First made 0.96 XP a second and Fifth 0.81 against 1.7 and 2.3 at the Owlbear fed; Second a worker
again from 21:34 (its re-attached fight step ran out first); five satchels made at 21:35 (worn: not checked);
the perfect pearl bought at 20:16 and worn by First, not Fifth; 46 points. **After a restart a re-attached step
runs to its end before a new rule is seen**: Second's birch step (1.5 h, an iron axe) holds 046's gold pickaxe and
axe until about 23:05. The queue after 047 is as it was: wisdom on the XP pick (044's C), the crafts in batches for
stage 3, obsidian bought instead of farmed.

**Report 047 read and accepted, 11-28 about 22:35 UTC.** `ca18220` on `origin/rework`; 145/145 (314 s); four new
scenarios, three red on `4fa5579`. A step that re-attaches at a boot starts its stall clock again (level steps
apart); the bound is max(20 min, 5 × a unit, 2 × the step's longest call with its trip) — 28 min for the cook, 27–31
for a tidy, 20 for the rest; a standing "stalled: its counter still" block on a craft's target is dropped at boot
with its strikes. **Alex restarted at 22:33:09 UTC, run `rqdc`**; the raw log's line: "block of
mat:cooked_trout@Third dropped at boot, its strikes 0". **The food is not back yet**: Third re-attached a step taken
at 22:22 while the cook was blocked — 58 Imp kills for obsidian (a Conjurer Skirt for First, "chain ~250 h"), priced
1.5 h, running at about two minutes a kill with 5 apple pies, so it ends about 00:30 UTC and the first bagful of
trout is banked about 00:45. **Left open by 047 (its decision 1)**: a call lost at a restart is still not in `done`,
so the step makes a bagful more, and where the bank holds just the step's units it ends in "no Trout" — a block and
a strike again. **Written, waiting for Alex's word: 047b** (`tasks/047b-echo-count.md`: a craft's and a recycle's
units counted at the call's echo; the offering retry's hour a category's, not the character's). **045's C in play,
the rest**: Third bought the two Astralyte Crystals at 22:16 ("worker, a tool"), brewed the 40 Minor Health Potions
at 22:20 ("worker, the day's offerings"), First and Second did the alchemy offering at 22:24–22:25 (13 of 15);
Fourth and Fifth, retried at 21:52 for combat, are not retried before 22:52 — the chat's "five minutes" for 045's
race 2b was wrong, the gap is up to an hour. **To look at next: a worker at combat 28 hunting the Imp for obsidian
at two minutes a kill** — "obsidian bought instead of farmed" moves to the front of the queue.

**Night of 11-28/29 (Alex, about 22:45 UTC): the day is closed, the fleet runs the night; 047b was running in
Claude Code and a restart follows it. For the morning, Alex's ask: the roadmap in plain words — what is in it, what
we do next and why (his example: why obsidian is needed at all).** For that talk, from `items.json`: 4 pieces of
obsidian make a bar (mining 30), and the bar is the base of the level-30 tier beside the gold bar — 6 bars in a
Conjurer Skirt, a Conjurer Cloak, an Obsidian Helmet, armor and legs, 7 in an Obsidian Battleaxe, 4 in each gem ring
(the Emerald Ring) and the Lost Amulet, 2 in the Golden Gloves; then 4–8 in the level-35 pieces (Dreadful Shield and
Armor, Ancient Jean, Diamond Amulet) and 5 in two level-45 weapons. The piece drops from the Imp and the demon
event; a skirt's 24 pieces stood at 367 kills short. The morning's check first: the journal of the night (each
fighter's XP against 30–60k, the cook's steps and blocks, the gold pickaxe and axe made and worn, 15 of 15
offerings on 11-29, 047b's report and its restart).

**Report 047b read and accepted the same night (about 22:53 UTC).** `69df3d4` on `origin/rework`; 148/148 (320 s);
four scenarios, all red on `ca18220`. A craft's units are counted at the call's echo (`ctx.crafted`), a recycle's
inside its step; fixed the same way: a training's batch runs and a sale's count (kept: the sale would have sold the
bank's kept units); left: a fight's win, a gather, a turn-in, a claim. The offering retry's hour is a category's
(`offered[name].retried`), the stored `retry` still counting for all. **Alex restarted at 22:51:53 UTC, run
`stj7`**; the five re-attached, no error. **For the morning**: Fourth's and Fifth's alchemy offering was due at the
first tick after 22:52:31 (the stored retry of 21:52:31; the 20 potions were not withdrawn by 22:52) — not seen yet.
**Third's Imp step is slower than the chat said**: 10 kills by 22:50, the last ones 3.1–3.2 min apart with the
apple pies gone, 48 left — it ends about 01:25 UTC, so the cook returns little before the old block's 02:24. The
step is priced "58 kills now (1.5 h)" beside "197 s a win": 58 × 197 s is 3.2 h — the units of a worker's kill
step do not use the verdict's seconds a win; to look at with the obsidian task.

Before that, the same afternoon: **Report 032c read and accepted (decision 88): `05e15c4` on
`origin/rework`; Alex restarted on it before the chat asked — run `wi4r`, boot 14:40:44 UTC on 11-27, 42 points. The
market's first hour on `122a769`: four purchases, 2,730 gold, each at or under its reference. Found in the journal:
the fighters do not level — on 11-27 First and Fifth spent 85% of their hours on kills that give no XP (the crafts'
training batches, coins) and made 850 and 1,260 combat XP against some 14,000 the day before; 032c's three-day road
says 31 / 31 with the bows or without. Task 033 is written (`tasks/033-fighters-fight.md`): `TRAIN_HUNT` off, no
fighter's step for coins on a no-XP task, a fighter's pick weapon is not a worker's. It waits for Alex's word (it
ends 029's "the whole fleet levels the crafts" for the fighters). After it: one verdict without potions (032c's C.4),
then the board's road.** Before that, the same afternoon: **Reports 032 and 032b read and accepted (decision 87): `122a769` on
`origin/rework` (`d702672` the market, `d5fe240` a boss is a source); Alex restarted at 13:45:17 UTC —
run `1cxk` on `122a769`, the five steps re-attached, 42 points. The first purchases expected: an Elderwood Staff for Fifth, owlbear hair, red
cloth, lizard skin, green cloth (5,356 gold by 032's part A) and the king slimeballs for two slime shields (14 for
3,822; the King Slime is no source — potion-free nobody wins it, with potions six slimeballs are 35 h of kills). The
cooldown is waited on the game's clock. The largest find: two perfect bows on sale (2 × 1,750) would lift the
fighters' XP by 66–74% and are no candidate (the fleet cannot make them). Task 032c is written
(`tasks/032c-bought-pieces.md`): a wearable on sale the fleet cannot make is a bought candidate; with no chain to
compare, a purchase needs at least 3 trades behind its reference. Alex: yes, let it buy. Order: 032c may start; its
report in a new chat, a restart after it; then the board's road (033). To hold
against play: the first `spend` records of the market, Third's slime shield, `wait` ÷ actions near 0.5 s.** Before
that, the same morning: **Report 031 read (decision 82): `fd8b44c` on `origin/rework` — `POTIONS` off,
`KITCHEN` off by the task's rule; Alex restarted the service on it before the chat asked — run `tmek`, boot
07:55:08 UTC on 11-27, all five steps re-attached, 42 points. On the road the fighters reach combat 40 on days 19–21
and 50 on day 33 (12-28; 030: days 23 and 39–42); 71 points on day 42. The chat's call: the kitchen goes on — play
shows the fighters resting 28% and 41% of their hours with 12,700 raw food and no cooked food in the bank. Task
031b is written (`tasks/031b-kitchen-on.md`, the one word, a short gate, the planner check after the push). Next:
Alex runs 031b; when its Summary is there he restarts; the chat holds Third's first day against the report's B.1.
Alex said yes to the market, "be careful with prices" (decision 83): task 032 is written
(`tasks/032-market.md`) — a need may be bought on the Grand Exchange under four rules (only a need's shortfall; at
most half the hours of the own chain at `goldPerHour`; an ask within 1.25 × the 7-day trades' median; 10,000 gold
a purchase and 25,000 a day), the order read again at the counter; the forward model buys nothing. Order: 031b,
a restart after its push; when 031b's session has ended Alex runs 032; its report is read in a new chat — the
first shopping list (its part A) before the restart. Then: the weapons past 30 on what the market leaves, and the
speed (the planner check takes 87 minutes).** Before that, on
11-26 (decision 81, written down on 11-27): reports 028, 029 and 030 accepted, 031 written. Before that, on 11-25,
late afternoon: **Report 027g accepted (decision 77): `c03bff4` on `origin/rework`; Alex
restarted the service on it before the chat asked — run `ghfm`, boot 15:56:46 UTC on 11-25, all five steps
re-attached, 39 points. Food works (a win on the pick 125 s → 67 s) and the fighters reach 45 eleven to fourteen
days sooner, then stand at 45–46 for three weeks (the potion a fight; Third cooks instead of brewing) and Second
stays at 31–32 until day 43 (it forges); 101 points against 106. Task 029 is written (decision 78,
`tasks/029-fleet-levels-crafts.md`; Alex: the fleet is behind in weapons, armour too — the whole fleet levels the
crafts, the roles' details are the chat's): a craft level under its target is a parent of supply, the fighters hunt
its drops, the crafter crafts; riding along — Fourth's bag, cooking to Fourth, food up to half a bag, Second stays a
worker. Order (Alex: 028 first, he wants to see the page): Alex runs 028, then 029 on top of it; both reports are
discussed in one new chat; one restart follows their acceptance. Beside them, in a parallel session: 026b, the
board read whole (decision 79) — done and read the same evening, 029 amended on it before its start (decision 80:
the others make 7,032 craft XP an hour from the bank with the whole account supplying, against 1,745 and 1,071
here; this fleet finished no task in 30 h). To look at in that chat: the fighters' first steps
with food on `ghfm` (expected 31/32 on 11-28, 36/36 on 12-02), and whether Fourth's jewelry training still blocks.**
Before that, at midday: **Task 028 is written (decision 76, `tasks/028-one-page.md`): one page instead
of Roadmap, Fleet and Character, every manual action deleted (Alex). Order: Alex runs 027g; its report is
discussed in a new chat and a restart follows its acceptance (the food should reach the fighters soon); then 028
on top of it, its report in a new chat, a restart after its acceptance.** Before that: **027g amended before its start (decision 75): what drops within 25% of the
pick's rate stays with the fighter; the board's first day on all 50 accounts is its part D. The chat read 17
accounts by hand: First and Fifth are 4th and 6th of 85 characters by combat XP an hour over 20 h; the others eat
and hardly drink; the leaders' crafts stand at 30–40. One page instead of Roadmap, Fleet and Character is proposed
as 028 and waits for Alex's word.** The same midday: **Task 027g is written (decision 74, `tasks/027g-fighters-seconds.md`): Alex
accepted 027d and 027e as they are and agreed that the workers hunt the materials; on food — nothing is kept in the
bank for a later fight, whoever fights eats; the cook cooks the by-products, no fishing for food alone (a switch,
measured on the road). Next: Alex runs 027g in Claude Code; its report is discussed in a new chat; a restart
follows its acceptance.** Before that, late morning: **Report 027f accepted (decision 73): `2d1dfa8` on `origin/rework`; Alex
restarted the service on it — run `0n77`, boot 09:42:41 UTC on 11-25, all five steps re-attached, 39 points.
Fourth works again (iron ore for the Steel Axe; its looping step was dropped by hand at 09:17 UTC). The same loop
had held Second for 5.6 h on 11-24 (found in the journal). From play: the fighters rest 55% of their day, and 984
Cooked Trout lie in the bank while their steps say "not in the bank yet". Next: 027g (the fighter's seconds) is
written in this chat once Alex answers the three questions (accept 027d/027e; a need's kills to the workers; how
much food).** Before that, the same morning: **Reports 027d and 027e read (decision 72): `44bb5f1` on `origin/rework`
(027d is `90597fe`); Alex restarted the service on it — run `42oo`, boot 09:11:08 UTC on 11-25, all five steps
re-attached, 39 points. Fourth has stood in a loop for a day and a half (its train step deposits and withdraws
the same gear every 22 seconds since 11-23 22:23 UTC; the stall rule never fired): task 027f is written
(`tasks/027f-train-loop.md`), an executor repair. Level first moved little: the fighters are not higher on day 14
and reach 45 on season days 63–66 where the leaders did on days 30–32; the measured brakes are material hunts
(a need's kills 2,037 h against 387 h of the XP pick) and rest (52–61% of a win's seconds). Next: Alex runs 027f
and restarts; 027g (the fighter's seconds) waits for his answers. `npm run check -- planner` fails on invariant 3
(an older defect) on both commits.** Before that, on 11-24, late evening: **Level first (decision 71, Alex): a fighter's level is a goal in itself,
the workers level the crafts for weapons and armour. Task 027e is written (`tasks/027e-level-first.md`): the
fighter's order (the XP pick before ranked objectives), the workers' first tier is the fighters' road, the craft
ahead of the fighters, the two defects at the wall of 45, and a read of where a fighter's seconds go. 027d is in
work in Claude Code. Next: when 027d ends, Alex runs 027e on top of it; both reports are discussed in one new chat;
one restart follows their acceptance. Then 027f: food for a levelling fighter (on 027e's measurement) and gold for
fares.** Before that, the same evening: **Report 027c accepted (decision 70): `9375a24` on `origin/rework`; Alex
restarted the service on it — run `3bd9`, boot 16:41:53 UTC on 11-24, all five steps re-attached, 37 points. The
Steel Pickaxe and the Steel Axe are expected within the first hours (Second, 48 tasks coins); the rod is not made
yet. Task 027d is written (`tasks/027d-tasks-coins.md`): tasks and coins, with the tool ranked by its payback.
Next: Alex runs 027d in Claude Code; its report is discussed in a new chat; a restart follows its acceptance.
Then 027e, the repairs (the sliver, the NaN, gold for fares; read-only: the_reaper's potions).** Before that, in
the afternoon: report 027b accepted and 027c written (decision 69; run `q0c4`, 13:31:47 UTC, `00151c3`). Before
that, at midday: **Report 027 read (decision 68): the task stopped before its commit — the
role road gives 84 against `a394ae1`'s 96, because nobody forges once Second fights; its change is in the
working tree, uncommitted, the service still runs `a394ae1` (no restart yet). Task 027b is written
(`tasks/027b-roles-weapons.md`): a fighter with a craft forges by need, a fighter with no admitted fight works
by today's rule, the board's first reading; it commits 027 and 027b together whatever the road says (Alex).
Next: Alex runs 027b in Claude Code; its report is discussed in a new chat; a restart follows its acceptance
(with `LEADERS=off`).** Before that, late morning: **Report 026 accepted (decision 67): the board watch is on the
schedule — every even UTC hour, the first scheduled read at 12:00 UTC on 11-24, into `logs/board/`; `555fd2b`,
no engine change, no restart. Next: Alex runs task 027 (the roles, already written) in Claude Code; its report
is discussed in a new chat.** Before that, the same morning: **Report 025 accepted (decision 65); Alex restarted the service on its code:
run `13i6`, boot 07:39:15 UTC on 11-24, commit `a394ae1`, all five steps re-attached, 36 points.** Task 026 is the
board watch (a standalone two-hourly read of the ladder, written on 11-23 in the Opus chat, to be run by Alex in
Claude Code); **task 027, the roles, is written** (decision 66) — its report is discussed in a new chat, and it
changes the engine: a restart follows its acceptance. The yardstick stands: 41 points within four days of the
restart (by 11-28), 50 within a week.
Before that, on 2026-11-23 (afternoon): report 024 was accepted (decision 60) and **task 025, the fight
round, was written** (decision 61 — Alex: risk is part of the game, fights at a 75–80% chance of winning are
fine; the leaders are read once a day on a schedule and the trends looked at in a week). 024 changed nothing
in the engine: no restart; the service runs `0yfi` (`7daf5e1`), 33 points at 12:58 UTC, all five on gathering
steps. Alex starts 025 at once; its report is discussed in a new chat. **025 changes the engine: a restart
follows its acceptance.** While 025 runs, Alex asked about the fleet's shape: **it goes on the model as the
first part of 026** (decision 62); nothing changes before 025's report. Later the same afternoon Alex set the
direction himself (decision 63): **roles now — First and Fifth fight for good, Second probably, Third and
Fourth carry the crafts; the leaders are read every four hours.** 026 becomes the roles, written on 025's
report; the gear road moves to 027.
Before that, at midday: report 023 was accepted (decision 58). **Alex had already restarted
the service on its code** before the chat looked: run `0yfi`, boot 11:48:03 UTC on 11-23, commit `7daf5e1`, all
five steps re-attached, the first outlook 361.6 s (46 expected by 12-14), 33 points at 11:58 UTC. The reference
road fell from 100 to **82** (the repairs 94, the new atlas 82: consumables by need now hold for works that never
complete); the potion-free set of 022 is out of reach as drawn (five of nine pieces wait for monsters nobody
wins safely or joins). **Task 024 is written** (decision 59, Alex's call: before anything else is repaired,
the top 25 fleets are read once and kept on disk, and this fleet is set against them and run through its own
simulator); the needs' rule and the gear road of decision 58 wait for its report. No restart.
Before that, the same morning: report 022 was accepted (decision 56: no first-tier policy; the gear
road next) and task 023, the repairs, was written (decision 57). No restart then: 022 changed nothing in the
engine; the service ran `0e2f` (`2db1053`) since 17:49:00 UTC on 11-22, 33 points at 07:34 UTC on 11-23.
Before that, on 2026-11-22 (evening): report 021 was accepted (decision 54), Alex restarted the service on
its code (run `0e2f`, 17:49:00 UTC, commit `2db1053`), **the approach was put on the table** (Alex: there must be
a way to silver; level first?) and task 022, the strategy experiment, was written (decision 55). Before that, in
the morning: Alex restarted the service on report 020's code (run `4zfd`,
08:39:04 UTC, commit `0bd4b6a`) and task 021 was written (decision 53). Before that, the same hour: report
020 was accepted (decision 52) and Alex was told to restart
the service; `logs/status.json` at 08:31 UTC still carried run `dxgi`, commit `b808b47` (019's code). Before
that, late at night on 2026-11-21: Alex restarted the service on report 019's code (run `dxgi`,
20:59:29 UTC, commit `b808b47`) and task 020 was written (decision 51). Before that, the same hour: report
019 was accepted (decision 50) and Alex was told to
restart the service; `logs/status.json` at 20:50 UTC still carried run `k66s`, commit `e68045a` (018's code).
Before that, at night: Alex restarted the service on report 018's code (run `k66s`,
18:47:56 UTC, commit `e68045a`) and task 019 was written (decision 49). Before that, in the late evening:
report 018 was accepted (decision 48) and Alex was told to
restart the service; `logs/status.json` at 18:37 UTC still carried run `qf93`, commit `b322195` (017's code).
Before that, in the evening: Alex restarted the service on report 017's code (run `qf93`,
17:01:00 UTC, commit `b322195`) and task 018 was written (decision 47). Before that, in the late afternoon:
report 017 was accepted (decision 46) and Alex was told to
restart the service; `logs/status.json` at 16:39 UTC still carried run `0gpn` (016's code, `c8cbd78`). Before
that, in the early afternoon: Alex restarted the service on report 016's code (run `[0gpn]`,
11:43:34 UTC, commit `c8cbd78`) and task 017 was written (decision 45). Before that, at midday: report 016 was
accepted (decision 44) and Alex was told to restart
the service; the log's tail at 11:37 UTC still carried run `[lxra]` (015's code), and `logs/` held only
`dev.log`. Before that, the same morning: Alex restarted the service on report 015's code (run `[lxra]`,
08:49:13 UTC) and task 016 was written (decision 43). Before that, the same morning: report 015 was accepted
(decision 42) and Alex was told to restart the
service; the log's tail at 08:36 UTC still carried run `[tdhi]` (014's code). In the night before: Alex restarted
the service on report 014's code (run `[tdhi]`, 23:32:54 UTC on 11-20) and task 015 was written (decision 41). On the evening of 11-20 report 014 was accepted (decision 40);
the log's tail at 18:13 UTC still carried run `[wj59]` (013's code). At midday: report 013 was accepted,
Alex restarted the service (run `[wj59]`, seen at 09:54 UTC) and task 014 was written. Earlier that day Alex was told to restart the service (the
log's tail at 09:44 UTC still carried run `[yewz]`, 012's code). Before that, in the morning: report 012 was
accepted, Alex restarted the service (run `[yewz]`,
07:31:51 UTC) and task 013 was written.

## The goal (Alex, 2026-11-18)
- **The client plays the season by itself.** Alex's target is every achievement of the season: 210 achievement
  points, which unlocks the last free reward, the Season 9 Gold badge. Member-only rewards don't matter.
- **What task 004 found, and how far it is believed.** By the map, 210 does not fit this season and about 100
  points do (working deadline 2027-02-24); left as it is, the client ends near 30. The account stood at 15 / 210 on
  2026-11-18. The first half of that is solid, the ceiling is not: the game gives a badge to the first account that
  reaches 210, so accounts are expected to get there, and a map that needs 117 weeks for it is wrong somewhere
  (Alex's objection, 2026-11-18). Task 005 checks the map against the leaderboard. **The working target is the most
  points by the season's end**: the planner does not aim at a number, it works down the list by points per hour and
  goes as far as the season lets it. Alex: this is the first season he plays seriously, more will surface on the
  way, and he has nothing to decide while the aim is "as far as it goes, automatically".
- **What task 005 found (2026-11-18).** The ceiling was the atlas's crafting hours, and they are wrong by more than
  ten times: the leader (`uaprsf`, a member) has five characters at combat 40–42 and one crafter at 40 / 41 / 35
  after at most 16–26 days. For this fleet the design expects **105–135 points by 2027-02-24, most likely about
  120**: bronze (105) likely, silver (158) only if everything goes right, gold (210) not this season — 27 points
  need raids, the Corrupted Portal alone takes 89 days from combat 45, and the leader holds 59 after a fifth of the
  season. The working target does not change: the most points by the season's end.
- **What task 007 found (2026-11-18).** The rule, run for the first time: the first week 15 → 31 points (the
  design expected 27). To the deadline **54 in all three rows, not 68–87**. The cause is not the rule: no gear is
  made, and the bank's gear gives no safe XP monster above combat 25 (First 29), so from about day 20 half or more
  of all hours are the fallback gather. The design's 68 came from a scratch model that fought with the atlas's
  plus set — gear nobody makes in stage 1. **The planner without gear by need is a gathering planner.** 54 is
  still nearly twice what the client reaches as it is (about 30). The expectation of 105–135 stands on the
  abilities to come and has no replay behind it until gear is in the core (task 009).
- **What task 009 found (2026-11-19).** With gear by need and supply through the bank the replay ends at **56
  (the three crafting prices alike), 59 when a win is enough** — against 54. The first week 15 → 33, 44 by day
  14; 67 pieces are made in the first eight days; every fighter is at combat 38 by day 33 — and there the fleet
  stops again: above 38 nothing craftable flips a monster (the pieces need tasks-coin crystals, event materials
  or a boss; coins turned into crystals up front change nothing), and from day 33 on 47% of all hours are the
  fallback gather. The 154 open points wait for: another layer 67, an event 35, gear above 38 15, `use` 10,
  unhandled 10, a raid 8, filler 6, a group 3. **56 is what the code that exists earns, not a forecast**: the
  forward model has no events and no keyed or paid transitions, so it sees neither the 102 points behind them
  nor the gear that event materials give. The expectation of 105–135 still has no replay behind it. What the
  replay does say is where the next points are: layers and events, not more of the core (decision 26).
- **What task 010 found (2026-11-19).** In real play potions were the dearest thing: 32–55% of the potion
  fighters' time went into brewing. Priced at what making another costs, four of five fighters leave potion
  fights at once, and live they did. The replay then ends at **49 / 49 / 49 / 52, against 56 / 56 / 56 / 59** and
  puts combat 35 on days 86–96 instead of 23–31. **Neither number is believed yet**: the 7 points are rule 4
  letting a road that fits no deadline outrank filler that fits (decision 28), and the slow combat rests on a
  forecast that drinks twice the potions the log shows and on by-products priced as if gathered for themselves.
  Task 011 calibrates both; until its replay is read, "the fighters reach 30 around day 17" (decision 26) is
  open again.
- **What task 011 found (2026-11-19).** The forecast's 6 potions a pig fight was the snapshot's set, not the
  simulator: on the sets really worn the model, Monte Carlo and the log agree (3.5–5), and at today's price those
  sets win the pig with no potion. The replay is back at **56 / 56 / 56 / 59** (default, potions at half price,
  potions free, a win is enough): the filler returns, and with one need per objective 31–51 pieces are made
  instead of 67. 56 is the ceiling of the code that exists: the other 154 points wait for a layer, an event,
  gear above 38, `use`, a raid or a group, as in report 009. **Combat does stall at 29–30, for the potion's
  price**: the pig gives no XP from 29, the safe XP monsters above it drink 5–14 minor health potions a fight
  (89–93% of the kill's price), and 78% of that potion's price is an algae priced as a fishing gather while the
  bank holds 2,099. Fighters at 30: days 41–64 at today's price, 13–22 with free potions. The gathering
  specialists reach 40 on days 5.8–15.7 either way.
- **What task 012 found (2026-11-20).** Two prices were off by a factor and one stock was priced as if it had
  to be gathered again. Fight XP: the gap rule was read one level off at both ends (full XP up to 5 levels
  above the monster, × 0.7 up to 10) and the set's wisdom was left out. A kill: `KILL_LOG` 1.3 on healing priced
  as rest at 5 HP/s; now the docs' rest (1 s per 1% of max HP) × 0.88. Stock is free while the bank holds 100
  runs of it, and the forward model drinks it. The replay: **63 / 70 / 56 / 65** (default, potions free, the
  field price always, a win is enough). The fighters reach 30 on days 10.6–13.2 (it was 41–64); the first
  gathering specialist reaches 40 on day 14.4 (Third's alchemy). **The next wall is combat 33–35, and it is
  potions**: the bank's 2,099 algae last about a week of potion fights, after that 90% of a fight above the pig
  is potion making, and nobody brews for a fighter whose alchemy is below the recipe. Free potions (row B) put
  four fighters at 40 by day 16 and still end at 70, with 62% of the hours in the fallback: past that wall the
  points are behind layers and events, as before. **63 leans on a shortcut** (the forward model keeps one
  potion of a brewed stack so that potion fights stay plannable): until potions are supply through the bank,
  play lies between rows C and A.
- **What task 013 found (2026-11-20).** Events are a calendar, not a wall: the spawns an objective needs × the
  mean time between spawns (the log's: 64% longer than the docs', 33 spawns in 69 hours). The replay: **77 / 85 /
  63 / 86 / 63** (default with events attended, potions free, the field price always, a win is enough, no
  events); the last row is report 012's 63 to the day. Events pay 15 points directly on 1.3% of the fleet's
  time: 7 by gathers at the two apparitions (mining and woodcutting 35; three role holders each, days 5-10),
  8 by event fights from about day 15; and they open the gold set at 30 (demon horns, capes, lizard parts),
  which brings 4 more. The price comes first: the gathering lanes outrank the combat road in the first
  fortnight and row A is 1-2 points below "no events" on days 7 and 14. **Today nobody is a member of any
  spawn**: mining 22-25, combat 22-25, and no fighter wins an event monster within ten levels. **77 leans on
  potions as 63 did**: at the field price (row C) only the apparitions are attended and the row ends at 63,
  7 above report 012's C. Play lies between C and A until the consumables round. Open at the deadline in every
  row: 73 points behind another layer; the fighters reach 40 on days 56-81 by default, 12-16 with free
  potions.
- **What task 014 found (2026-11-20).** Consumables are planned now: needed as gear is needed, made through
  the bank by whoever is placed best, taken by the fight step that planned them. The replay: **87 / 94 / 77 / 89
  / 68 / 86** (default, consumables free, report 013's model, a win is enough, no events, all five as
  alchemists). The fighters reach combat 40 on days 36-40 (it was 56-82) and stand at 44-46 at the deadline;
  Third's alchemy is at 40 on day 2.7 (18.6). **The wall is planned, not cheaper**: 79% of the fight and making
  hours are making (87% inside the fights before), supply is 55% of all hours, about half of the fleet's whole
  season goes into potion and food ingredients, and algae (ten fishing gathers each) is the largest target. A
  potion heals 0.2-0.7 HP a second of making against rest's 5-7: it is never a cheaper heal, it is a win. From
  combat 30 every XP pick drinks about ten health potions a kill; past 36 there is no road without the greater
  health potion (alchemy 40). A is 5 points below C on day 30 (the kill objectives wait for their stock) and
  ahead from day 31. Free consumables are worth 7 more points, a second alchemist nothing. **The 73 points
  behind a layer are open in every row**: they wait for keys and tolls, and combat 40 now comes with 57 days
  left. **87 leans on event fights** (decision 40): A is 19 above "no events", and a trip carries one stack of
  a potion while the model credits the member's whole hour.
- **What task 021 found (2026-11-22).** The fight solve was wrong in 76 of 2,320 cap pairs and 7 tiers and is
  repaired (a fixpoint, nested in its caps, at the tier of the best set known; `check-solve`); **the wall at combat
  23–26 was not the solver**: the forward model strands characters behind a paid transition (four on Sandwhisper
  Isle, 260 gold over the floor against a 1,000-gold fare back). The road from the 11-21 file: 78 → **82**; from the
  11-22 file **98**, the fleet fighting to the end; the service's own run of 12:46 UTC expected 103. The replay:
  88 / 121 / 108 / 86 / 81 (A / B / C / E / G). A season from a live World takes an hour: the service's child plays
  21 days again.
- **What task 023 found (2026-11-23).** The runner's fight faults were one rule broken four times and are
  repaired; an offering no longer gives away what gear is made of. **The reference is 82, not 100**: 6 points
  were event kills the potions could not pay for, 12 are the first atlas of the repaired solver — cheaper
  fights make consumables by need hold for works that never complete (65% of the hours make potions). And the
  potion-free set of 022 is half out of reach: five of nine pieces hang on the owlbear, the cyclops and the
  portal demon. The replay: 92 / 121 / 102 / 84 / 89 (decision 58).
- **Alex, 2026-11-22: the approach itself is on the table.** He believes there must be a way to **silver (158)**
  and asks whether to level the heroes first and take the achievements faster afterwards, or whether another way
  exists (his question of 2026-11-18, decision 11, again — this time with an exact model to answer it). What the
  chat read from the journal (decision 55): in 30 hours of play the fleet fought 1.6% of its time, gathered 85%,
  spent a quarter of it on potion ingredients, gained three combat levels and one point; an hour of fighting costs
  about seventeen of making. And from the code: rule 3 sees the nearest gate only, gear by need charges a crafter's
  whole road to one fighter, `fit` is yes or no. **By today's rule silver is out whatever is repaired** (about
  100, the fighters at 44–46 only at the deadline, 64 points behind combat 46–50). Task 022 plays the alternatives.
  The working target stays the most points by the season's end; which policy gets them is Alex's to choose on
  022's numbers.
- **One planner decides what the fleet does next and moves on by itself** — "the roadmap". Alex at most adjusts
  priorities, and doubts there is much to adjust.
- **No manual queues in the UI.** Alex hardly used them; if something has to be done by hand, the planner is wrong
  and gets fixed there.
- **Nothing of the hive is needed** once the roadmap advances on its own: no craft orders, no earn-gold, no
  achievement goals as features of their own.
- Alex's words: feel free to rework the whole solution and to remove functionality.

## How we work
- Planning happens in the desktop chat; work happens in Claude Code. One topic per chat; a topic stays in its chat
  as long as it lasts (Alex, 11-27: no new chat for every report).
- The planning chat writes task files straight into `tasks/` (it has file access to this project and to
  `G:\alex\hub`). Claude Code executes one task and writes `tasks/NNN-name.report.md`; the report is discussed in the
  chat; then the next task is written. Tasks, reports, docs, code and commits are in English.
- **Alex is asked only what is his to decide**: what the game is played for, what is spent, what is deleted for
  good. Technical choices and estimates are settled in the planning chat and recorded here; a report's "Decisions for
  Alex" that are not his get their default.
- The rules for working next to the live service are in `CLAUDE.md` ("Working rules"; since task 056, 11-30), so
  every Claude Code session has them: only this directory is changed and scratch goes to `D:\Temp`; the live service
  is not started, stopped or restarted, nothing is built into `dist/` or written under `logs/`; no request to the
  game unless the task allows it; the planning chat's files (`tasks/*.md`, this file, `docs/season-plan.md`,
  `stage.json`) are read, not edited; commits are staged by path and pushed to `origin/rework`, never to `main`
  (decision 38); no new dependency; English. A task's "Rules" names only its own rules and what it lifts.
- What a task file holds since 056:
  - "Read first" names files of `docs/arch/` (and reports), not `CLAUDE.md`;
  - the gate ends "the reference follows: <the files of `docs/arch/`>; `check-docs` green", never "`CLAUDE.md`
    follows" — `CLAUDE.md` changes only with a command, a rule of its own or its map; what was measured or decided on
    a date stays in the task's report;
  - the report sections: Summary (with whether a restart is needed) · Decisions for Alex · How Alex verifies · Files.
- Claude Code makes every commit (leftovers included); one task at a time; it never writes the next task. Files
  inside the project may be deleted when the work calls for it.
- **Alex restarts the service himself (`npm start`). The planning chat tells him when** — after a task that changes
  the engine is accepted.
- **The chat can read the service's state** (found 2026-11-21): copy `.ammo/storage.db` and `.ammo/storage.db-wal`
  to the chat's own machine and open the copy with sqlite (never the files in place). The same copy works for
  any file of about a megabyte (source files, a report, an hourly log file from task 016 on): copied, it can be
  searched there. The table
  `nodejs_webstorage` holds UTF-16 keys and values: `ammo:v1:state` (the characters, `bankItems`, `bankDetails`,
  the account's points, the last sync), `ammo:v1:planner` (the running steps with their why, `blocked`, the
  config patch, the costs), `ammo:v1:simdev` (the record of `validate.ts`). `ammo:v1:token` is the game's token:
  never printed, never copied into a file. The raw log (65 MB) cannot be copied; its tail can be read.
- Nothing is handed to Alex to do by hand except what only he can do in the game's UI.

## Decisions so far
1. **No rewrite from scratch.** The foundation is kept (API client, catalog, simulator, gear solver, server/tab
   split, the item executor); what sits above it is redesigned. Evidence: `docs/audit/code-audit.md`.
2. **A harness before any change** (done, task 002).
3. **The hive is replaced, not repaired**, by a planner driven by the roadmap. It becomes the only writer of the
   queues, so "who owns the head of a queue" (audit B) and "whose stock is this" (audit D) are designed into it
   instead of being patched onto eight writers.
4. **Small defects of features that may disappear are not fixed** (🔁 spin, double "Train pins", "Fleet helps"
   ordering, `prepare` lost at restart). Defects of the executor are fixed (task 003).
5. **Report 003, decisions 1–3: A each** (the defaults; the code already does this). The gear swap still banks a
   replaced gear piece at once; "make room" covers a strip, a withdrawal and a bag change; `brewKeep` and `foodKeep`
   stay. Their fate is settled by the planner's stock reservations, not before.
6. **Facts before design.** The planner's design waits for the achievement map (task 004). Done.
7. **Report 004 accepted (2026-11-18); its decisions 1–3: A each.** The target is the most points by the season's
   end; the order is open (decision 11). The working deadline is 2027-02-24 (the API's start date
   2026-10-24 plus the docs' "approximately 4 months"). Raids are out of the planner's first scope: 27 points, all
   behind combat 45–50, none of them in reach this season; the design only must not rule them out.
8. **How far the map's verdict can be trusted** (checked in the chat against sections E–H):
   - **The ceiling is not established.** The map's 85,600 character-hours for the whole road cannot be right for
     the game as designed: a first-to-210 badge exists. 77,000 of those hours sit in the 27 steps past combat 40, and
     they are the atlas's levelling and crafting hours (H.11, H.12) under the model's dearest assumption (H.10). The
     event floors (the Corrupted Portal: 64 spawns, 89 days) rest on guessed kill times and ignore spawns bought
     with gems. Until the leaderboard has been read (task 005), neither "210 is out" nor "silver is out" is a
     fact for this account; they are the map's reading.
   - "About 100" is the solid part: the first 44 steps of the order cost 8,300 character-hours of the 10,200 the
     season holds, and they are gathering, refining, tasks, recycling and fights up to level 32, priced by the docs'
     formula and the log.
   - Beyond that the numbers are soft. +4 points (bronze, 105) sit behind 3,000 hours of levelling to combat 40 and
     +10 more behind another 4,200; those hours are the atlas's `craftTrain`, which looks too high above skill 40
     (map H.12), and the model levels all five characters and three gear crafting skills per band (H.10). If the
     atlas is two or three times too high, 105–115 fit; if it is off by more, more does.
9. **The build order follows the points — provisional, see decision 11** (map F): the planner picks an
   achievement's work itself (30 → 66 points
   by the deadline) → map transitions (→ 84) → the whole fleet on a live event (→ 98) → group boss fights without a
   click (→ 101) → `use` on purpose. Calendar time is the scarce thing: each stage in service early is worth more
   than a complete design late. The first stage runs on today's queue items, next to the hive if it has to.
10. **Spending: the planner spends by itself** — gold, tasks coins and event currency — where that earns points
    sooner than work does, above the 20,000-gold floor that exists today. It is in-game currency only. The design
    (task 005) says how gold is budgeted; map G has the amounts. Gold is scarce (about 6,000 a day from tasks,
    about 107,000 in the bank on 2026-11-17) against boat fares up to 400,000, obsidian 350,000 and backpacks
    250,000, so this is a budget, not a list of approvals. Alex can tighten it whenever he wants. (This replaces the
    report's default, "spend nothing new", in the light of Alex's "automate as far as it goes".)
11. **"Achievements first" is the goal, not the order** (Alex, 2026-11-18: level the heroes high first, collect
    achievements on the way and after?). The map's order is greedy, points per marginal hour, and blind to three
    things: 81 of the 195 open points need combat 41+ and 64 of them 46–50, so everything above about 110 points is
    a levelling plan; the high-level points hang on events, and each day below an event's gate is spawns lost; low
    work gets cheaper with level (tools cut the gather cooldown, stronger fighters kill faster). Against pure
    levelling: favors are capped per day and must run from now; the gathering chains to 50 are cheap (about 250
    hours a specialist) and are themselves the gathering achievements; and if the gear crafting hours are what the
    atlas says, an all-in on levelling pays nothing by the deadline. Not argued out in the chat: task 005 compares
    plans by points at the deadline (greedy, level first to 30 / 40 / 50, a mixed spine) with the leaderboard's pace,
    and the build order of decision 9 follows from the result. Working guess: levelling is the main line, per-day
    and event work runs whenever its gate is met, by-products fall as they may, and the work with no other use
    (tasks, recycling, obsidian, pearls) is filler or last.

12. **Report 005 accepted (2026-11-18).** Checked in the chat: both commits; `src/state/loopkit.ts:61-76`,
    `src/state/queue.ts:1449` and `:1470-1475`, `src/plan/hive/skills.ts:48-55` say what the report claims; the
    leader's levels are in the snapshot. Not checked there: `git status`, `npm run check` (Claude Code ran them).
    It replaces decision 8's ceiling (see "What task 005 found") and confirms decision 11's working guess: a
    levelling spine, per-day and event work as interrupts, filler last. How far the numbers are believed: the range
    rests on **one soft number — gear crafting at a tenth to a quarter of the atlas, shown for the leader only**;
    this fleet's own hours per crafting level at 25–35 settle it, about a week after the planner runs. The scratch
    model is deleted and its scoring rule (A.2, rule 3) was never run: the stage figures (68 → 87 → 110 → 126 → 133)
    order the work, they are not forecasts.
13. **The architecture is `docs/design/planner.md` as recommended**: one pure `decide(character, world)` recomputed
    at every step boundary; a step is bound to a character when it starts; 90-minute chunks compiled to today's
    queue items with `pl:` ids; one `interrupt()` with one class order; plan-time reservations; measured costs
    replace estimates; nobody is ever paused; all five characters behind a per-character flag, Fifth first for a
    day; the old writers switched off by the flag and deleted as soon as all five run on the planner (decision 15).
    Settled in the chat on top of it, to
    keep stage 1 thin:
    - spending in stage 1 is the static rule "Lost World Maps only"; the gold-per-hour table (D.2) waits until
      there is a second thing worth buying (tolls);
    - `scripts/check-planner.mts` prints the first week and replays rule 3 to the deadline before the runtime task
      ships; it asserts invariants (a step for everyone, nothing on an unreachable layer), not the exact order;
    - the "another character would do it 1.5 times faster" rule (B.4) is left out of stage 1 unless the check
      script shows the first-free-takes-best rule doing something silly.
14. **Layers and free transitions come first (task 006), before the planner** — the first half of the design's
    stage 2, as an executor fix. Reasons: it does not depend on the planner (every queue item works behind a
    transition once `moveTo` and `nearest` know layers); `pick` and `cost` of the planner's core stand on
    `route()`; Fourth and Fifth mine at 24, and at 30 the `train` item walks to the gold rocks' coordinates on the
    overworld and loops on 598 without pausing; mining past 30 on three characters is on the spine's critical path
    (resource events need skill 35). It closes three parked items: 598 as an outage, no `transition` in the runner,
    gathering training at 35–39. Then: 007 planner core (pure, no restart) → 008 runtime (restart; Fifth on) →
    009 Roadmap as home, all five on → clean-up (the next task, no week of waiting) → 010 gear by need → keys and
    tolls → the fleet on
    events → group boss fights → `use`.
15. **Report 005's decisions, answered by Alex on 2026-11-18** ("as proposed"): (1) tasks become
    filler — A; (2) backpacks are no longer bought — A, and task 006 drops the wish from the merchant's list, so
    the old standing order stops spending 50,000 a piece before the planner exists; (3) the hive, pins, helpers,
    🔁, the queue editor and the Roadmap's suggestions are deleted for good — A, and **at once, not after a week**
    (Alex: he does not plan to play by hand): the clean-up is the task right after all five characters run on the
    planner. The old writers were also the automatic fallback, so from then on a planner defect is answered by a
    fix or by `git revert` and a restart, not by handing a character back; the day with Fifth alone (008) is the
    trial; (4) gems are not spent by the planner, the first bag is reported — B. Note for (1): a character-hour of
    fights earns about 236 gold against 124 for tasks (design D.2), so less task work is not less gold; only the
    tasks coins slow down (526 in the bank on 2026-11-17).

16. **Report 006 accepted (2026-11-18).** Checked in the chat: both commits in `.git/logs/HEAD` (`425097b` Rework
    notes, `929017d` 006); `src/plan/route.ts` and `src/state/loopkit.ts` read in full — regions, `route()`, one leg
    per `moveTo`, `nearest` ranked by `travelSec` through `FREE` are as the report says; `isOutage` and the pause
    path of `runLoop` (`src/state/queue.ts:1437-1438`, `:1483-1511`); all 30 `nearest(` calls of `queue.ts` pass a
    character. Not checked there: `npm run check`, the typecheck, the build, `exec.ts` and the UI callers (Claude
    Code ran them). **Alex restarts the service.** The first live proof is the report's step 8 — a `transition` in
    `logs/dev.log` with no 598 after it — and it waits for the first character that goes through one.
    - **One regression, the planning chat's own** (task 006 said "the ordinary error path"): a 598 at action time
      now pauses the queue. Before 006 it was held for 60 s and the next tick picked again. It still happens
      honestly when an event tile expires between the look and the action (the local clock against the server's).
      A paused queue also misses the daily offerings: `scheduleOfferings` skips a queue that is not running. Rare,
      so no task of its own. Task 008 fixes it on both sides: the runtime never leaves a character paused (design
      C.4), and in `runLoop` a 598 is a vanished target — look again once, then skip the item, never pause.
17. **Offerings (report 006, section 7): the gap is structure, not a defect of the item.** 19 of 105 in seven days;
    75 of the 86 missed had no daily trigger (fixed on 11-16). What is left, a day:
    - **The combat offering is lost by all five** until its item can be had: the brackets ask for Ogre Eye and Demon
      Horn, and the ogre is not a safe win. Five quarter-levels of combat a day — the dearest loss on the list.
      Consequence: "makes today's offering item obtainable" counts as a gate flipped for gear by need (task 010)
      and for `pickMonster`'s bonus; until then the planner's core reckons with 10 offerings a day, not 15.
    - **A skill under 10 has no bracket**: gear-, weapon- and jewelrycrafting stand at 1–2 on the four characters
      that do not craft them, about three offerings a day on average (estimate: three of eight rotating skills).
      Each would level a skill its character never uses; only the favor is lost, and the 467 favors left fit at 10
      a day (47 days). Not planned; looked at again if favors become the constraint.

18. **Report 007 accepted (2026-11-18).** Checked in the chat: both commits in `.git/logs/HEAD` (`abccb85` Rework
    notes, `13ac755` 007); `decide.ts`, `pick.ts`, `cost.ts`, `roles.ts`, `forward.ts`, `compile.ts`, `stock.ts`,
    `types.ts`, `config.ts`, `xp.ts` read in full — rules 1–5, the four answers, the chunk, rule 3's bundle (only
    achievements whose every missing gate is a level of that lane), the +10%, at most four items with `pl:` ids
    are as the report says. Not checked there: `targets.ts`, `reach.ts`, the check runs, the typecheck, the build
    (Claude Code ran them). No engine change, no restart. What it found is under "The goal". "Spine or greedy" is
    not shown: no crafting lane ever has a bundle, so the three crafting prices give the same 54.
19. **Gear by need moves up; the order of decision 14 changes.** Was: 008 runtime → 009 Roadmap and all five →
    clean-up → 010 gear. Now: **008 the runtime, Fifth on** (Fifth's first week needs no gear: highwaymen to 25,
    coal, steel, mining 30, gold) → **009 the core's second round, pure, no restart, written and run while Fifth's
    trial day runs** (decision 20) → 010 the Roadmap as home, the outlook, all five on → 011 the clean-up → keys
    and tolls → the fleet on events → group boss fights → `use`. Reason: with all five on and the hive gone nobody
    makes gear, and combat stops on day 2.3; the season's critical path is gear → combat → events (decision 11).
    The runtime does not wait for it: a gear piece is bank stock, and a gear step compiles to today's items.
20. **What 009 holds** (from report 007's replay; settled when 009 is written):
    - `gear:` targets by need — a piece that makes the next XP monster or a gate's monster a safe win; the
      crafter's level becomes a gate the fighters' points wait behind; the forward model makes gear. This is where
      rule 3 gets its crafting bundles and "spine or greedy" shows.
    - First: what stops combat at 25 — the gear, or the word "safe"? (`ownedFightRec`, `src/plan/jobgear.ts`: the
      pessimistic pass wins too.) Second–Fourth win pigs, not safely. A loss costs a walk from (0, 0); if "safe" is
      the wall, it becomes a price. The replay prints per fighter at 25 the next monsters with win, safe and kill
      seconds, from the bank and with craftable gear. Fifth's kills and losses in the trial are evidence.
    - A level gate is priced by what the character can do, not by the atlas's plus set; no XP source up to the
      gate → it waits for gear. (First's 96 hours on pigs toward combat 32.)
    - A material made by another craft is a target of its own, with the bank as the buffer (strangold, palm
      planks, mithril bars, the potion brewer's four inputs; the diamonds' 71-hour step becomes source chunks);
      the forward model deposits what is gathered. Today 18 points on 6 achievements are "unhandled".
    - Alchemy 12–19 is levelled by crafting potions, as a craft step with gathered inputs; no engine change if
      today's items carry it (4 points behind it).
    - Roles hold still: the crafting roles pinned to today's crafters (Second weapons, Third gear, Fourth
      jewelry, First cooking), the gathering specialists as design B.3; objective work and the recycling filler do
      not move a role, and the filler trains the role's own skill (in the replay First took weaponcrafting to 31
      by recycling while Second stayed at 20).
    - The gear pool: two fighters do not plan with the same single piece.
    - Left until the replay with gear: five characters on one objective (coal on day 2.3). With nothing else to
      do it is not wrong.
21. **Task 008, settled in the chat on top of the design** (in the task file as "What is settled"): one character
    on by default; Alex's config stored as a patch over the defaults; no outlook yet (a forward run is 8–14 s on
    the service's one thread); a step that ends with no unit done is blocked like a stall; an interrupt that
    pauses is removed, the step stays; a 598 is a vanished target for every queue (look again once, then skip);
    a brake at six step starts in ten minutes; each chunk keeps its bank reset; the smallest UI — a switch per
    character and the step's `why` in the queue panel — so Alex can see what Fifth does and hand it back. Found
    while reading `runLoop`: a start issued from inside an effect on `queues` is lost (`startQueue` returns while
    the ending loop is still in `liveLoops`, and the loop's `finally` drops `running`); the task names the trap.

22. **Report 008 accepted (2026-11-19).** Checked in the chat: both commits in `.git/logs/HEAD` (`54f01ab` Rework
    notes, `f3a476f` 008); `src/state/planner.ts` read in full; in `src/state/queue.ts` the guard (`refused`),
    `insertItem` / `dropItem` / `resetQueue`, `runLoop` with the 598 path, `runQueue` / `haltQueue`,
    `scheduleOfferings`, the `withdraw`, `buy`, `craft` and `claim` handlers; `sync.ts` (the boot order, the two
    reads), `eventorders.ts`, `apply.ts` (a claimed row leaves `pendingRewards`), `compile.ts`, `hive.ts`
    (`setHiveManual`, `skipAssignment`). The seam holds as the report says: the effect only queues a microtask,
    each exit of the loop is one synchronous run, and `runQueue` either cancels a pending stop or launches a new
    loop. Not checked there: `npm run check`, the typecheck, the build, the scenarios, the harness,
    `QueuePanel.tsx` (Claude Code ran them). **Engine change: Alex was told to restart the service on 2026-11-19;
    from that restart Fifth is the planner's and the trial day runs.** Found while reading; none of it holds the
    trial back:
    - Fifth's first step (Tanner's Exchange) is the first purchase with an item currency the client makes by
      itself (report 004 had it as a by-hand gap). If the `buy` fails the pair is blocked for 6 h and Fifth goes
      on to the highwaymen; the dev log shows which.
    - `fallback()` ignores `blocked` (the report's own note): a fallback chunk that ends empty is decided again at
      once, at the pace of a bank reset, and the brake does not end it. Sign: `flapping` more than once. 009.
    - The core's memo tables (`fightMemo`, `cutMemo` in `reach.ts`) are keyed on the bank's gear as a string and
      never emptied. In real play the bank's gear changes with every reset, so nearly every decision misses the
      memo (about half a second each — fine) and the table grows by some kilobytes per decision: nothing in a day
      with one character, megabytes a day with five. 009 bounds them and keys them on something that holds still.
    - The take-over opts Fifth out of the hive through `skipAssignment`, which calls the guarded `stopQueue` and
      `removeItem`: "the planner owns this queue" lines in the activity log at the first boot, and the hive may
      count Fifth's assignment of the running wave as done (its items are gone). Cosmetic; goes with the hive.
    - An achievements read from the tab's panel replaces the list outside `readAchievements`, so a completion
      first seen that way starts no claim; the next completion or the next boot claims it. For 010.
    - A 598 now skips an item in every queue. With 🔁 on, an item that answers 598 every time is skipped, recycled
      and tried again without a pause. After 006 only event tiles vanish and `ev:` items are never recycled, so
      no case is known; it goes with 🔁.
23. **Task 009, settled in the chat** (in the task file as "What is settled"):
    - **Safe stays the rule; gear by need is the answer to "wins, but not safely".** A price for risk needs a
      loss probability the simulator does not give. 009 prints what decides it: a replay row in which a win is
      enough (an upper bound on what "safe" costs), the table of monsters each fighter wins unsafely, and whether
      the simulator could give a probability. Fifth's trial adds real losses, if any.
    - **One rule for gear, flips and speed-ups alike**: a craftable piece is needed when "make it, then do the
      work with it" takes at most 85% of the hours of doing the work without it (∞ when there is no safe win).
      The work is a fighter's road to its next combat gate or an open kill objective; a gathering tool on a lane
      is the same rule. The piece scores the points behind that work over the hours of the whole chain, the same
      number on every link, and a crafter's missing level is a level target that carries it. This is rule 3 with
      more kinds of gate — where "spine or greedy" finally shows.
    - **The bank is the buffer.** A material short in the bank is a target of its own: `src:` (a gather or a
      hunt, chunked by actions, banked at the step's end) or `mat:` (a craft from banked stock). That handles the
      materials made by another craft and the diamonds' 71-hour step with one mechanism. Supply is made for open
      demand only, never ahead.
    - **No spending yet**: no gold, no tasks coins. A piece that needs a bought material is listed with its
      price, and the question comes to Alex only if the replay says it matters.
    - Roles are pinned in the defaults (crafters as today; gatherers as design B.3, with the two event extras per
      lane written out); a combat gate is priced by the character's own XP sources; alchemy 12–19 levels by
      brewing; the fallback honours blocks; the forward model deposits, wears and makes gear.
    - The core does not import `src/plan/hive/*`: it is deleted in the clean-up. What the planner needs from it
      is restated in the core.
    - Two edits to the runtime ride along (units read past a trailing `deposit-all`; the brake covers supply).
      Nothing goes live until a restart; **from 009's commit on, any restart brings the second round's core live
      for whoever is on.** With Fifth alone on, chain work is not offered (its crafter is not the planner's).

24. **All five are the planner's since 2026-11-19 09:25 UTC** (Alex switched First–Fourth on with the button, on
    the chat's proposal: they had stood idle since the hive was stopped on 11-18 21:03 UTC). Stored as his patch
    over `DEFAULTS.on`. Each took a Highway Patrol chunk and the units in flight were subtracted as designed (401
    → 356 → 307 → 258 → 213). The "day with Fifth alone" of decisions 13 and 19 is thereby cut to ten minutes; the
    old writers stay in the code as the way back (the same button) until the clean-up. Consequences:
    - **No restart before 009's report is accepted**: a restart after its commit brings gear and supply chains
      live for all five at once.
    - 010 no longer turns anyone on; it is the Roadmap, the outlook, and the list below.
    - **Offerings, as Alex saw them on 11-19 (none done that day).** Not the brackets: the item already falls back
      to the next lower bracket it can complete (`offeringPick`, live since 11-18); the Fleet panel shows only the
      own bracket's requirement, which reads as "stuck on Owlbear Hair". The cause was the trigger: at 00:05 UTC
      every queue stood stopped, `scheduleOfferings` skipped them all and wrote the day's marker, so nothing
      catches up; and the panel's "+ Queue" is refused for an owned character. From the next 00:05 UTC on the
      planner's interrupt fires for all five whether or not a queue runs. For the task after 009:
      - a character switched on (or found at boot) with offerings of the day still open and no offering interrupt
        issued that day gets one — per character and day in the planner's state, not the old marker;
      - the panel's buttons call the interrupt for an owned character, or go;
      - the panel shows the bracket the item will take;
      - `pickMonster` / `pickNode` do not know an active favor (× 1.5 XP and drops on its target until the
        reset): count it;
      - decision 17's second gap again, now that Alex names offerings a priority: the three gear crafting skills
        to 10 on the four characters that do not craft them (about three more offerings a day). Proposed to him
        as a cheap one-off target for the round after 009. **Dropped (Alex, 2026-11-19)**: a bracket's requirement
        sits anywhere in its range (mining 10–20 asked for coal, a level-20 node; woodcutting 10–20 for spruce,
        level 10 — `scripts/check-offering.mts`), and a craft offering must be crafted by the character itself,
        banked items do not count. Skill 10 would complete it only on some days; a reliable 10–20 bracket means
        skill 20 on twelve skill lanes, far more than three offerings a day are worth.
    - Seen in the log of 11-18 evening (the hive's last wave): Third lost two skeleton fights in a row and Fifth's
      skeleton fight was refused as no win — evidence for "safe" (decision 23).

25. **Report 009 accepted (2026-11-19).** Checked in the chat: the three commits in `.git/logs/HEAD` (`a879ad3`
    Rework notes, `c57f81d` Rework notes with decision 24, `52e7f44` 009); `decide.ts`, `gear.ts`, `supply.ts`,
    `bundle.ts`, `gates.ts`, `stock.ts`, `compile.ts`, `config.ts` and `src/state/planner.ts` read in full — the
    need rule (`G + H1 ≤ 0.85 × H0`, drop the dearest piece while it holds), the three works, `billOf` with the
    shared virtual bank, `src:` / `mat:` / `gear:` candidates scored by the parent's whole chain, the pinned
    roles, the wall in `bundleOf`, the pool less the others' reservations, the three item shapes of a supply
    step, `measure` past the trailing `deposit-all` and the brake over supply are as the report says. Not
    checked there: `reach.ts`, `cost.ts`, `forward.ts`, `pick.ts`, `roles.ts`, the check script, the check runs,
    the typecheck, the build (Claude Code ran them). **Engine change: Alex was told to restart the service on
    2026-11-19 (afternoon); from that restart gear and supply chains are live for all five.** The report's own
    readings, accepted:
    - **A trade for an item currency is a chain, not spending** (hard leather for cowhide, cloth for wool,
      snakeskin for snake hide): a `mat:` step `[withdraw, buy, deposit-all]`. Tanner's Exchange proved the item
      shape live on 11-19.
    - **A far gate is walked to its wall**: the level target stops at the first level with no XP source and the
      score prices the rest at the last pace. Without it nobody levelled past 25 for `grand_master`.
    - **The budget missed** (the first week inside `npm run check`: 110 s against 40 s, the gear solver) stays
      missed for now; `scripts/check.mts` got a longer backstop for it. A forward run to the deadline is 216–225 s:
      the outlook cannot be that run (report 009, section 8, says what to cut).
    - **The open questions it answers.** *Safe*: a wall worth about 3 points (row D, an upper bound: the model
      has no losses), not the wall that stops the fleet — the gear above 38 is. Safe stays the rule; a loss
      probability is cheap when wanted (`monteCarlo` on the solved set, about 2 ms per 1,000 fights). *Spine or
      greedy*: combat is a spine (21% of all hours go to levelling it toward `grand_master`); crafting is not
      exercised — every piece asked for was within the crafters' 20–21, so the three crafting prices give the
      same 56. *What gear crafting costs* is therefore still open, and does not matter until gear above 38 is in
      reach.
    - **Known as it goes live** (none of it holds the restart back; 010 takes them):
      - the brake counts every start: six short supply steps inside ten minutes block everything for 30 minutes
        and the character gathers a fallback chunk. Sign: `flapping` with `mat:` / `gear:` keys;
      - a made piece is in every fighter's pool: whoever starts a fight step first wears it, extra copies follow;
      - a shared kill objective is counted whole for each fighter (five battlestaffs for 401 highwaymen);
      - the model treats the bank's potion stacks as inexhaustible; real fights brew when a stack drains.
26. **The order after 009 follows the replay's walls** (it replaces the tail of decisions 14 and 19). The Roadmap
    and the outlook earn no points and move back; the tasks have been taking half a day each, so the order below
    is about what the fleet meets first, not about weeks:
    - **010 — the live round** (restart). What the first hours of chains in real play show (the planner's lines
      of `logs/dev.log`, read by the task: the log is 61 MB, too large for the chat); the brake counts steps
      that ended blocked or empty, not every start; short supply steps in a row; a made piece kept for the
      fighter it was made for; a shared objective counted once; the offerings list of decision 24; an honest
      `waitingOf` for a material sold for tasks coins; and **tasks coins spent on an objective's own material**
      (crafted_with_honor: one astralyte crystal, 12 of 526 coins — decision 10 allows it; 009 only held it
      back). The `use` objectives (10 points) ride along if they compile to today's items.
    - **011 — keys, tolls and `has_item` transitions**, with the gold budget for fares (67 points wait behind a
      layer; the gathering specialists reach 40 around day 14).
    - **012 — the fleet on events, and events in the forward model** (35 points, and the materials of the gear
      above 38; the fighters reach 30 around day 17).
    - then the clean-up, the Roadmap as home with a cut-down outlook, group boss fights.
    Provisional until the first live hours are read: a defect of the chains in real play goes first.
27. **Task 010, settled in the chat** (2026-11-19, after the restart; in the task file as "What is settled").
    The restart of 14:57:11 UTC was clean: all five steps re-attached (four `lvl:combat:25` on pigs, Fourth on
    Intermediate Miner's coal), so the first decision of 009's core came only when those steps ended — the chat
    saw none. What the log's tail did show, under 008's core, decides the task:
    - **Potions are the dearest thing in real play.** Second, Third and Fifth fight pigs with Small Health
      Potions; 16 potions last four to six fights, and the next batch is ten minutes of sunflowers: about two
      thirds of the step is brewing. `killSeconds` (`src/plan/bis.ts`) prices a potion's heal at the rest rate
      and says so in its own comment. **A consumed potion costs what it takes to make another** — one function
      for the solver, the planner and the executor. Safe stays the first tier. Potions as supply through the
      bank are not built: with an honest price a fighter brewing its own is the same hours; decided again from
      010's numbers.
    - **The brake is per target** (six starts of one target in ten minutes block that target for 30 minutes;
      a ceiling of 20 starts of any kind keeps today's behaviour).
    - **Offerings**: the planner keeps the day per character and catches up (boot, switch-on, the tick); a
      removed interrupt comes back after an hour; the panel's buttons issue the interrupt and the panel shows
      the bracket the item takes; an active favor counts in `pickMonster` / `pickNode`.
    - **The first hours are read by the task** (read-only; nothing found there is fixed in it), with where the
      time goes per character, and what `src/sim/validate.ts` counts.
    - **Moved out of 010** (against decision 26): a made piece in every fighter's pool, a shared objective
      counted whole, the tiny supply steps — hours, not days; parked. Tasks coins on an objective's own
      material and an honest `waitingOf` go to 011, which becomes "keys, tolls and what is spent". The `use`
      objectives wait for their own look.

28. **Report 010 accepted (2026-11-19).** Checked in the chat: both commits in `.git/logs/HEAD` (`163b8f8` Rework
    notes, `93790c7` 010); `src/plan/planner/decide.ts`, `src/plan/xp.ts` and `src/state/planner.ts` read in full —
    `fieldSec` / `potionSec`, the brake per target with the ceiling of 20 starts, `offerDay` / `offeringsDue` /
    `catchUpOfferings` / `offeringLater`, `favorsOf` in `worldOf` are as the report says; `gear.ts` and
    `src/sim/validate.ts` read for task 011. Not checked there: `bis.ts`, `src/sim/combat.ts`, `exec.ts`,
    `queue.ts`, the panel, `pick.ts`, the check runs, the typecheck, the build (Claude Code ran them). **The engine
    change is already live: Alex restarted the service at 16:22:33 UTC**, when Claude Code had finished the work
    and was waiting for more log (the commit followed at 16:47 UTC; `src/state/planner.ts` was last written at
    15:28 UTC). No further restart. The log's tail read in the chat (18:38–18:48 UTC): no potion, no sunflower, no
    `flapping`, no lost fight; Fifth on skeletons without potions (sample `kill:skeleton` 67 s against 143 s,
    +60 XP a kill with the favor); Fourth on `src:diamond_stone` at the copper rocks; the others on supply. The
    report's readings, as the chat takes them:
    - **49 against 56 is not what the potion's price costs.** At the end of `rank()` (`decide.ts`) the real
      candidates are tried by fit and then by points per hour before any filler is looked at, so the road to
      `grand_master` (fit 0) outranks ecologist, tasks_coins_fan and pearl_fisher. 011.
    - **The slow combat is not believed yet**: the forecast drinks 6 small health potions a pig fight, the log
      about 3.2; an algae is priced at a whole fishing gather. 011 finds the cause of the count; the replay gets
      rows for potions at half price and free.
    - **The offering's lost skeleton fights are not a defect** (against the report's note and the chat's first
      reading): 3 losses in 41 fights are about ten minutes of walks; the offering paid 2,550 XP and the favor
      (× 1.5) for the day, and "only a safe win" would have skipped the combat offering for all five. Left as it
      is; looked at again if a hunt loses more than one fight in five.
    - **A shared objective counted whole per fighter is no longer "hours, not days"** (decision 27 parked it):
      at 18:39 UTC Fifth hunts 62 skeleton bones for a Steel Battleaxe for Fourth for `i_want_bacon` (chain
      ~22 h) while Second wins pigs. The cause is `gear.ts`, work (b): `H0` is the fighter's own hours for all
      that is left, ∞ when it does not win safely, so a flip qualifies for every fighter. 011.
    - Potions as supply through the bank: not built (the report: 8% of a full batch is all it saves).
    - **A restart while a task runs loads the working tree.** It went well this time. Alex restarts when the
      report exists; a task writes its report last and does not wait for more log after it.
    - Seen in the tail, for 011's read: the diamonds for `diamond_in_the_sky` (5,788 gathers, ~42 h) are mined at
      the copper rocks — no XP for a miner at 24+, and ore nobody needs. Whether a by-product should count in the
      choice of a node is the same question as the algae's price.
29. **Task 011, settled in the chat** (2026-11-19; in the task file as "What is settled"). A calibration round
    goes before keys and tolls, because the order of 012 and 013 hangs on numbers nobody believes:
    - **Filler that fits goes before a road that does not**: `first` → real that fits → filler that fits → real
      by points per hour → filler by points per hour → fallback. A road that fits nothing takes the fallback's
      hours, not the filler's.
    - **The forecast must say what a real fight drinks**: the log's pig fights against `simulate` (expected,
      pessimistic, Monte Carlo); the cause is repaired — the expected mode's proc count, the model of a proc, or
      the sets — no fitted factor. `validate.ts` records predicted against real potions from now on.
    - **`potionSec` is not changed**; the by-products are printed, and the replay's rows become A default,
      B potions at half price, C potions free, D a win is enough (the three crafting prices gave the same number
      three reports running). C is the anchor against report 009's 56.
    - **An objective is the fleet's work**: for gear by need, what is left less what is in flight; `H0` is the
      best-placed character's hours; one need per objective. A fighter's own road stays per fighter.
    - The offering's hunt stays as it is. A made piece in every fighter's pool, the tiny supply steps and the
      brew batch at a step's tail stay parked.
    - **The order after it**: 012 keys, tolls and what is spent; 013 the fleet on events; then the clean-up.
      Looked at again with 011's replay: the day the fighters reach 30 says how soon events can pay.
30. **Report 011 accepted (2026-11-19).** Checked in the chat: both commits in `.git/logs/HEAD` (`5a60dae` Rework
    notes, `f4d4118` 011); `decide.ts`, `gear.ts` and `src/sim/validate.ts` read in full — the order at the end of
    `rank()` (first → real that fits → filler that fits → real by points per hour → filler by points per hour →
    fallback), work (b) (what is left less the others' steps; `H0` the least hours among the characters that win
    safely; one need per objective, the least `G + H1`, ties to the name) and the two potion fields of a
    `Deviation` are as the report says. Not checked there: `reach.ts`, `cost.ts`, `supply.ts`, `apply.ts`, the
    check script, the check runs, the typecheck, the build (Claude Code ran them). **Engine change: Alex was told
    to restart the service on 2026-11-19 at about 20:05 UTC**; the next look at the log confirms it and checks
    acceptance step 7 (a kill objective named beside one character only). The log's tail at 20:03 UTC, still on
    010's code: First, Third, Fourth and Fifth mine copper for `src:diamond_stone`, Second fights skeletons for
    `lvl:combat:25`. The readings, as the chat takes them:
    - **Verdict (c) stands**: the simulator and the expected mode are not repaired; the new record in
      `validate.ts` decides the rest (initiative) from the next potion fights.
    - **A by-product counts** (the open question of decision 28). An ingredient the bank holds beyond what open
      demand reserves is free while the stock lasts, and the field price returns when it is gone. The forward
      model must then debit what a fight drinks, so the replay lands between rows A and C honestly instead of
      at either end.
    - **The live bill of a shared objective was 25% of the fleet's hours** (3.56 of 14.1 character-hours,
      16:43–19:34 UTC, 150 blue slimes at 0 XP among them). Fixed by 011; step 7 checks it.
    - **The diamond chain is the next live loss**: four of five characters at the copper rocks (0 mining XP, ore
      nobody asks for) for a craft gated at mining 35 that the chain neither tests nor prices; coal drops the
      stone at the same rate with 2,060 mining XP an hour — XP toward that very gate. About 8 more hours of four
      characters until the stones are there. Not stopped by hand; the rule is repaired in 012.
    - **Two prices are off by a factor, the same way everywhere**: the fight-XP formula reads about two thirds
      of the real XP (skeleton at combat 23: 24 against 38), and kill seconds are about twice the log's
      (skeleton 127–143 s against 59–67 s; a craft step 5 s against 13–23 s). The day the fighters reach 30 and
      whether the pig really ends at 29 hang on them.
    - **The order after it** (it replaces the tail of decision 29): **012 — the prices round**: a by-product's
      price with the stock debited in the forward model; the fight-XP formula against the log's fights and the
      docs; why a kill is priced at twice its real time; the node of a `src:` gather (what else the gather
      gives: XP toward an unmet gate of its own chain, ore the open chains are short of) and a chain whose
      parent craft is gated; the replay again. **013 — keys, tolls and what is spent. 014 — the fleet on events.**
      Then the clean-up. Reason: the tasks take an hour or two, the specialists reach 40 around day 6–16, and
      what the fleet loses today is in the core's prices. Alex: ok (2026-11-19).
    - Not taken up: row B is below row A on day 14 (37 against 42) and row D too (36) — the greedy's path, not
      looked into; work (c) has section 4's fault in structure and never fired in the replay.
31. **Task 012, settled in the chat** (2026-11-19; in the task file as "What is settled"). The restart is
    confirmed: the log's tail at 20:10 UTC carries run `[50ry]`, the copper gathers and Second's skeleton step
    (66/69) re-attached.
    - **Fight XP is repaired at its cause** (wisdom of the set worn, the gap rule, or the base), from the docs
      and every won fight of the log; if wisdom, the planner's XP uses the wisdom of the set it plans with.
    - **A kill's seconds are decomposed** (the fight's cooldown, the turns, healing, walks, `KILL_LOG`) and
      repaired part by part; rest becomes the docs' 1 s per 1% of max HP; `KILL_LOG` is re-measured as one
      number afterwards. No factor per monster. **Food is not modelled**: the task prints what healing really
      costs, the planning chat decides from that.
    - **A step has a fixed cost** (the reset, the walk, the deposit), from the routes, once a step.
    - **Stock is free; what the stock does not cover costs the field price**: an ingredient is free while the
      bank holds 100 runs of it (the shortcut of `pickRecipe`), all or nothing, by-product or not; one function
      for the solver, the planner and the executor's solves. **The forward model drinks**: a fight step's
      potions leave the bank, so the stock runs out in the replay as in play.
    - **The node of a `src:` gather is per character**: the least net seconds per item, net of the XP share
      when the character holds the lane's role (a specialist's level is wanted anyway). No credit for a node's
      other drops yet; printed.
    - **A gated craft in a chain is priced and carried**: the parent's hours include the road to the level, and
      the level is a candidate for the lane's role holders with the parent's score.
    - The replay's rows: A the default, B potions free (the upper bound), C the field price always (the lower
      bound), D a win is enough.
    - Parked as before: a made piece in every fighter's pool (next in line), the tiny supply steps, the
      offering's hunt, `initiative`, work (c).
32. **Report 012 accepted (2026-11-20).** Checked in the chat: the commit in `.git/logs/HEAD` (`1d76174` 012, on
    top of `a3b9558` Rework notes); `src/plan/xp.ts`, `src/sim/cost.ts`, `src/plan/planner/config.ts` and
    `src/plan/planner/pick.ts` read in full — `fightXp`'s gap rule and wisdom, `wisdomOf`, `potionPriceOf`
    (`COVER_RUNS` 100, all or nothing), `restSeconds(hp, maxHp = 500)`, `KILL_LOG` 0.88, `STEP_BANK_SEC` 42,
    `potionStock`, `pickMonster` with the set's wisdom and `pickSource` (net of the XP share, the two-chunk
    guard) are as the report says. Not checked there: `reach.ts`, `cost.ts`, `supply.ts`, `forward.ts`,
    `decide.ts`, `gear.ts`, `jobgear.ts`, the check script, the check runs, the typecheck, the build (Claude
    Code ran them). **Engine change: Alex was told to restart the service on 2026-11-20 (morning)**; the log's
    tail at 07:19 UTC still carried run `[50ry]` (011's code). The next look at the log confirms the restart and
    reads the report's acceptance step 7 (coal for a miner's `src:diamond_stone`, the `lvl:mining:35` why, no
    `mat:` / `gear:` / trade step at 0.0 h). The readings, as the chat takes them:
    - **The three repairs stand** (fight XP, a kill's seconds, a step's fixed cost). `KILL_LOG` 0.88 rests on
      reconstructed sets (0.81–1.13 at the extremes); the measured means carry the live plans, as before. "The
      pig ends at 30" is the docs' reading (gaps 11–16 are not in the log); the first fight at a gap of 11
      settles it.
    - **Food stays unmodelled for now.** For a fighter that eats, healing and the food's whole making cost
      19–33 s a fight against the 33–64 s of rest the price assumes; 0.88 is the mix of 11-19. It goes into
      the consumables round with the potions, and `gatherPays` (still on 5 HP/s) with it.
    - **Row A (63) leans on the one-unit stack.** In play nobody brews for a fighter whose alchemy is below the
      recipe (minor health: 20; the fighters stand at 16–19), so until potions are supply through the bank play
      lies between rows C (56) and A. Row B (70; four fighters at 40 by day 16) is that round's ceiling in
      today's replay; what combat 40 is worth behind layers and events no replay sees yet.
    - **The cursed wood** (row A: 4,121 h of `src:cursed_wood` for an objective that does not fit — 35% of all
      hours, nine tenths of them potion making) is rule 4 as decided: a road that fits nothing takes the
      fallback's hours. Not changed. Noted for the consumables round: those fights drink the stock the combat
      road wants, and the drinks take stock that supply banked for an open parent.
    - **The timing turned over.** The fighters now reach 30 (events, potion fights) on days 10.6–13.2, before
      the first specialist reaches 40 (day 14.4). All three walls are a week or more away and a task takes
      hours. The chat's first reading kept the order for the size of what stands behind each wall (a layer 67
      points, an event 35); decision 33 corrects it.
    - Seen in the log's tail (05:16–07:19 UTC, 011's code), for 013's read. `i_want_bacon` completed at 07:18
      (+2). **A running kill step is subtracted whole from what is left while the achievements read already
      counts its kills** (read from the plan lines, not from the code): at 06:09 First planned 3 pigs with
      about 56 open (Fourth's 55-pig step stood at 47/55) and went woodcutting; Fourth took the last 45 at
      06:21. No kill wasted; the points came about half an hour late. Pig kills sampled at 57–82 s against
      estimates of 104–133 s (012 repairs that). Three characters share `intermediate_lumberjack` (+1 in
      ~44 h); Third levels alchemy 18 → 20 on Air Boost Potions (375 green slimes at 0 XP inside the step).
    - **The order after it**: decision 33. New in the line: **the consumables round** — potions and food as
      supply through the bank (who brews and cooks for whom, the stock kept for the road that earns points,
      healing priced as what it is), in service before the fighters pass 28. Parked: a restart repeats one
      action per running item; a drop objective chunked in actions; a made piece in every fighter's pool; the
      tiny supply steps; `initiative`; work (c).
33. **Task 013, settled in the chat** (2026-11-20; in the task file as "What is settled"). The restart is
    confirmed: `[yewz] server start` at 07:31:51 UTC, all five steps re-attached (First, Second and Fourth on
    `ach:intermediate_lumberjack:0`, Third on `lvl:alchemy:20`, Fifth on `ach:intermediate_fisherman:0`).
    - **The order changed: 013 is the fleet on events, 014 the consumables round, 015 keys, tolls and what is
      spent**; then the clean-up. Decision 29 tied the order to the day the fighters reach 30, and 012 moved
      that day from 41–64 to 10.6–13.2. Read in the chat from `maps.json`, `resources.json`, `monsters.json`
      and `events.json`: **everything behind a paid or keyed transition wants gathering 50, combat 44–55, a
      boss group or a raid** (the island: palm, swordfish, torch cactus and adamantite at 50, monsters 44–50,
      the empress a boss; the lava underground: monsters 52, fishing 50; the lich and the priestess are bosses;
      the Rosenblood House wants the cloak, so a raid). The one exception is the Enchanted Forest (5,000 gold):
      its mushroom is alchemy 40 and feeds a `use` objective. So keys and tolls pay from about the fifth week;
      before that they only decide whether a specialist's road from 40 to 50 scores. **Events are in reach
      now** (corrupted ogre 20, full moon vampire 24, bandit lizard 25; demon and corrupted owlbear 30; cultist
      emperor 35; the two apparitions at mining and woodcutting 35) **and a spawn cannot be made up later**:
      22–25 spawns with five characters for each apparition, one about every 33 hours. The potion wall
      follows at combat 28–35. Alex asked for the task in the same chat and was told of the change with it.
    - **Event work has one writer, the event interrupt**; a target with an `event` gate is never a step.
    - **A spawn counts when its content serves open demand**: an open objective's kills, drops or gathers, or
      an event-only material an open parent's bill is short of. XP alone is none.
    - **Everybody capable goes**, chosen one by one on the pool less the earlier members' sets, with 15
      minutes left after the walk and the reset, while the demand left exceeds what the members so far bring.
    - **An event whose demand can still complete by the deadline goes before any step**; one that cannot fit
      even with everybody on it calls nobody. No comparison with the interrupted step's score yet: the
      replay's row E (no events) against row A says whether events took time from better work.
    - **An event in the score is a calendar, not a wall**: the spawns needed × the mean time between spawns,
      one function for `rank()`, the bundle, the bills, the forward model and the runtime. An event
      achievement sits behind its level gate like any other, so the roads to mining and woodcutting 35 and to
      the event monsters' levels carry its points.
    - **The forward model attends events by expectation** (a share of each member's time, no dice); row E
      with `events: 0` must still end at 63.
    - Riding along: in flight for an `ach:` target is what a running step still has to do (the runtime's World
      only; the pigs of 06:09 UTC); `supply: supply:`; `CLAUDE.md`'s gap rule.
    - Out: merchants, gems, boss events, events behind a toll, potions as supply, food, spending.
34. **Report 013 accepted (2026-11-20).** Checked in the chat: both commits in `.git/logs/HEAD` (`a7a1fe5` Rework
    notes, `c8266ac` 013); `src/plan/planner/events.ts`, `src/state/eventorders.ts`, `src/plan/planner/config.ts`
    and `src/state/planner.ts` read in full: `gapSec`, `usableSec`, `possibleMembers`, `calendar`, `eventDemand`
    with "can still pay", `eventMembers` (one at a time on the pool less the earlier members' sets, 15 minutes
    left after the walk and the reset), `tripOf` ending in the step's own reset, `ownedEvents` / `busyOf` / `sent`
    / `eventPollMs`, and `worldOf`'s in-flight rule for `ach:` steps are as the report says. Not checked there:
    `decide.ts`, `bundle.ts`, `supply.ts`, `gear.ts`, `gates.ts`, `targets.ts`, `forward.ts`, the check script,
    the scenarios, the check runs, the typecheck, the build (Claude Code ran them). **Engine change: Alex was
    told to restart the service on 2026-11-20 (midday)**; the log's tail at 09:44 UTC still carried `[yewz]`
    (First, Fourth and Fifth on coal for `lvl:mining:35`, Second on birch, Third on green slimes for
    `lvl:alchemy:20`, fight 416 of 503 at +0 XP). The next look at the log confirms the restart and reads the
    report's acceptance step 7. The report's two decisions are not Alex's; answered in the chat:
    - **The spawn rate is the log's**: `SPAWN_LOG` 1.64 stays and is measured again at every log read (each
      spawn now writes a `plan: event` line). It is a factor without a mechanism: three spawns overlapped on
      11-17 23:21-23:41 UTC, so "one event at a time" is out; a cap on concurrent events or a slower roll are
      not. It flips no fit today: strange_miner needs 12 spawns of 42 expected, magic_harvester 19 of 42.
      The one place it could: corruption_eradicator. A month in it needs 185 spawns at the ogre or 122 at the
      owlbear against 56 expected of each, and each event's calendar is taken alone (`eventDemand`); across
      both events it is about 74 of each, which the docs' rate (92 expected) would cover and the log's does
      not. Looked at again when the rate has more spawns behind it; an objective that two events serve is
      then priced across both.
    - **The trip ends with the step's own bank reset**, as built; `queue.ts` and `exec.ts` stay untouched.
    The readings, as the chat takes them:
    - **77 against 63 is half firm.** The 7 points of the apparitions are gathers and need a third to a half
      of the spawns expected. The 8 points of event fights, and the gold set they feed, are priced with
      potions free inside the hour; row C (the field price always) attends the apparitions only and ends at
      63. Play lies between C and A, as before.
    - **What goes live with the restart is small**: the poll every 2 minutes, one `plan: event` line a spawn,
      the apparitions' points behind mining and woodcutting 35 in the bundles. No spawn has a member yet.
    - **The early price is accepted**: A is below E on days 7 and 14 (32 / 36 against 33 / 38) and 14 above at
      the deadline.
    - **An event fight's potions** (read in the chat, `events.ts contentSec`): the membership gate prices them
      at nothing, and the executor brews in the field when the bank holds none, so a member could spend its
      hour on sunflowers. The first fight members come about day 15: the consumables round has to be in
      service before.
    - **The Nomadic Merchant trip of 11-17 23:31** (72,000 gold withdrawn, nothing bought) is task 003's `buy`
      defect, repaired on 11-18; not a new one.
    - **Two miners on `lvl:mining:35` for one craft's points**: with strange_miner behind that level asking
      for three members it is what the fleet wants; left.
    - **The order stays: 014 the consumables round, 015 keys, tolls and what is spent.** Row B over row A is 8
      points in today's replay, but what it moves is the day the fighters reach 40 (12-16 against 56-81), and
      that day decides whether the 73 points behind a layer come into reach this season. Bag stock (below)
      rides along in 014.
35. **Task 014, settled in the chat** (2026-11-20; in the task file as "What is settled"). The restart is
    confirmed: the log's tail at 09:54:09 UTC carries run `[wj59]` (First, Fourth and Fifth on coal, Second on
    birch, Third at fight 460 of 503 against green slimes at +0 XP); `[yewz]` wrote its last line seen at
    09:44:09. Read in the chat for the task: `stock.ts`, `reach.ts`, `forward.ts`, `supply.ts`, `decide.ts`,
    `cost.ts`, `types.ts`, `compile.ts` of the core; `src/plan/xp.ts`, `bis.ts`, `consumables.ts`;
    `src/state/exec.ts`.
    - **What is wrong is one thing: nobody plans consumables.** The core prices a potion at the fighter's own
      field seconds (`xp.ts fieldSec`: no tool, the surest node) and plans one only while the pool holds it; in
      play a fight item brews only when the potion has no supply anywhere and the fighter's own alchemy meets
      the recipe (`exec.ts provisionPotions`), so for the fighters at alchemy 16-19 nobody brews a level-20
      potion at all; the forward model bridges that with `drinksOf`'s shortcuts. Food is the fight item's own
      business (`provisionFood`: bank, cook, gather and cook), priced as rest × 0.88.
    - **One writer**: an owned character's fight item never brews, cooks or gathers an ingredient. Characters
      the planner does not own keep today's behaviour.
    - **By need, as gear**: a potion or a food is needed for a run of fights when making it and fighting with
      it takes at most `NEED_RATIO` of the hours without; a recipe nobody meets is a need all the same and its
      level a candidate of the lane's role holders.
    - **Through the bank, for a horizon**: the need is a parent of supply (`mat:` by whoever may craft, `src:`
      by whoever reaches the ingredient) with the score of the work the fights are for; the demand is what the
      next two chunks drink and eat for each character on the work, plus a fifth. Stock is shared from the
      best-scoring parent down: that answers "who drinks first".
    - **A fight step takes what it planned** (its `withdraw`, the quantity, not the stack) and is as long as
      that covers; **running dry ends the step**, it blocks nothing.
    - **One price, the chain's**, by the best-placed maker with its tools; healing priced as eating or rest;
      `KILL_LOG` measured again for that reading.
    - **An event's fights are stocked for one spawn**, as a reserve no other bill takes; nothing is brewed on
      a trip.
    - **The forward model brews, cooks, drinks and eats through the bank**; `consumables: 0` is report 013's
      model whole and must still end at 77. Rows: A default, B consumables free, C report 013's model, D a win
      is enough, E no events, F all five hold the alchemy role.
    - Riding along: what lies in a bag is stock on its way (the bills count it; a withdrawal still waits for
      the bank).
    - **The question behind the task is its section 2**: what the potion wall is made of. If it is the
      ingredient gathers whoever does them, the round moves who makes potions and when, not how much they
      cost, and the lever is elsewhere (a higher tier, a tool, gear, gold). The section prints each lever as
      hours a combat level and what gold would buy; nothing is bought before 015.
    - Guesses of the chat, to be looked at with the replay: the horizon of two chunks, the margin of a fifth,
      `NEED_RATIO` reused for consumables, the event reserve of one spawn.
    - Out: any purchase, keys and tolls, the merchants, a `mat:` step that gathers its own inputs, `SPAWN_LOG`
      (the new ratio is printed, the constant stays unless it left 1.3-2.0).
36. **A lab tab for the replay (Alex, 2026-11-20, while 014 ran).** Asked when the interface changes, Alex kept
    the order (014 consumables, 015 keys and tolls, the clean-up, then the Roadmap as home). He then asked
    for the "emulator" as a tab of its own: change the parameters, the priorities and the steps, run it, look
    at the result, and tell the planning chat what to correct in the real roadmap. What exists for it: the
    forward model (`src/plan/planner/forward.ts`) and the replay of `scripts/check-planner.mts`, by
    expectation, no dice; the knobs of `PlannerConfig` (`first`, `weight`, `exclude`, `filler`, `roles`,
    `risk`, the deadline); `setPlannerConfig` to apply a patch to the real planner. What it needs: a run
    outside the service's one thread (a child process; a season is minutes, the whole check about 18), a
    start from the live World and not only the 11-18 snapshot, a forced opening per character ("this one
    does X first") since a step is otherwise the rule's to choose, two runs side by side, and a button that
    applies a run's knobs. Placed after the Roadmap task, which builds the same off-thread run for its
    outlook; the lab is that run with other knobs. To be told to Alex with every result: the model's
    differences between two runs are worth more than its absolute points (54 to 77 in five reports as prices
    were repaired).
    - **Its name is the Lab** ("Лаборатория"; Alex liked the word). **A thin first version, then shaped by
      use** (Alex, the same day: he does not know yet what he wants from it and has to touch something first).
      So the first version is the least that can be played with: start from the live World, the knobs that
      exist, one run off the service's thread, its result beside the default run's. The forced opening, the
      "apply" button and anything else wait for what he asks for after using it; no design ahead of that.
37. **The journal goes first: 015 is the journal, 016 keys, tolls and what is spent** (Alex, 2026-11-20: "yes").
    His idea was to improve the logs so that the chat can read them too: a new file every hour, more detail
    for analysis. Settled in the chat: hourly files of the raw log do not help (an hour is about 0.9 MB of
    action lines; the chat reads a file whole or its tail and cannot search; on 11-20 it saw the restart and
    could not find its time). What does:
    - **A journal beside the raw log**, one record a line, machine-readable: a step started (who, key, answer,
      why, units and hours planned), a step ended (units done, seconds taken against the estimate, where the
      seconds went: fight, rest, eat, bank, walk, gather, craft; potions drunk, food eaten, XP, what was
      banked), blocked / flapping / defect / no step, every interrupt, every `plan: event` decision, a restart
      with the commit it loaded, an achievement completed, the day's offerings. A couple of hundred lines a
      day: the chat reads a day whole.
    - **The raw log a file a day.**
    - **A status file rewritten every minute**: per character the step, its why and since when; the points;
      the last error; the run id and its commit. The chat's first read; a stale one says the service is down.
    - **A daily snapshot of the World** (the characters, the bank, the achievements' progress). Nothing
      reconstructs it later: it is the Lab's and the outlook's starting point and what the replay's forecast
      is held against, day by day.
    - The log factors (`KILL_LOG`, `SPAWN_LOG`, the step samples against their estimates) are read from the
      journal from then on; a task's "read the log" section becomes a read of the journal.
    After 014, because 014 changes the log's lines. An engine change: a restart follows.
    - Raised with Alex the same day as "not to be postponed" (his answers are recorded when given): the
      repository has no remote, every commit is local and on one disk (`.env`, `.ammo/` and `logs/` are
      ignored, so a push is safe); the service runs the working tree, so a crash or a reboot while a task
      runs loads half-done work (decision 28's near miss), and a second checkout at the accepted commit for
      the service would end the rule "restart only when the report exists"; nobody is told when the service
      stops; the season's end date (open question) is his to look up.
38. **Alex's answers to decision 37's list, and the bank (2026-11-20).**
    - **Push to a new branch, not `main`** (Alex: the repository exists; `main` gets the work when the rework
      is finished). The chat was wrong to say there was no remote: `.git/config` has `origin`
      (`git@github.com-personal:alver/artifactsmmo_client.git`), the local branch is `main` and the rework's
      commits were never pushed. So task 015 starts by creating `rework` at HEAD and pushing it with its
      upstream; every task from then on pushes its commits there. Nothing is pushed to `main`.
    - **The service's own checkout goes with the clean-up**, no hurry (Alex: "if the service goes down, it
      goes down, I bring it up when I can"). Until then the rule "restart only when the report exists"
      stays, and no alert is built.
    - **Bank space** (Alex asked whether he can buy more, or free some by recycling or selling outdated gear).
      Read in the chat: the game has `bank/buy_expansion` (+20 slots, the price rises with each;
      `BankDetails.next_expansion_cost`), the client wraps it (`docs/game-actions.md`: `buyExpansion`) and
      nothing calls it: no button in `TableTabs.tsx`, `FleetView.tsx`, `CharacterPanel.tsx` or `ActionBar.tsx`,
      no caller in `src/state/queue.ts`, `exec.ts` or `store.ts`. Selling is the event merchant's whitelist
      only (`src/plan/events.ts SELL_FLOORS`: sap, shell, golden shrimp, golden egg). Recycling exists as a
      queue item and as the planner's filler; outdated gear is never recycled on purpose. **No handling of a
      full bank (462) was found** in `queue.ts`, `exec.ts` or `store.ts` (searched for the code and the
      words; the generic error path was not traced): every step starts with a bank reset, so a full bank may
      stop all five. The Bank tab's header shows used / slots. Alex was asked for that number: with few slots
      free it is a small task of its own before the journal, otherwise it goes into 016 ("what is spent"):
      the planner buys an expansion when the free slots run low (spending: his yes), a 462 is answered
      instead of met, and gear no solve will pick again is recycled (what is destroyed for good: his yes).
    - **Sap is sold and it is a potion ingredient** (Alex, the same day: "why sell sap? it is needed for the
      potions"). He is right. The whitelist is a rule of the hive's time: the merchant order sells every sap
      above 300 and every shell above 50 (`merchantOrder`, `SELL_FLOORS`), 300 being somebody's guess of what
      the recipes need. And the same number is read the other way round by the planner: `stock.ts available`
      subtracts `floor(code)`, so the last 300 sap and 50 shells are what a step may **not** plan with (read
      in the chat in `stock.ts:42-46`; whether the bills go through `available` or the raw bank was not
      traced). For 016: nothing an open bill can use is sold, the sell floor stops being a planning floor, and
      what is sold at all is decided there with the rest of what is spent. Not touched while 014 runs.
39. **The bank is nearly full: 103 of 110 slots (Alex, 2026-11-20). The bank goes first: 015 the bank, 016 the
    journal, 017 keys, tolls and what is spent, then the clean-up** (the task numbers named in decisions 36-38
    shift by one; the bank and sap items that decision 38 sent to "016" are this task).
    - Alex's answers: the planner may buy bank expansions by itself ("probably yes"; he does not know how the
      price grows and wants to know at which point to stop); outdated gear is recycled, "definitely": if a
      piece is ever wanted again it is made again.
    - **A full bank is met by nobody** (traced in the chat): `src/api/client.ts` retries 499 and 461 only;
      `exec.ts bankOff`, `loopkit.ts`'s deposit and the gear swap's deposit pass a 462 on as an error; the
      item pauses, the planner blocks the step's target for 6 hours and decides again, and the next step's
      reset meets the same bank. So the targets are blocked one after another. Not seen in play yet. A
      deposit into a stack the bank already holds needs no slot, so it is new codes that fail.
    - **What 015 holds** (the task file is written in the chat that accepts report 014: 014 is changing
      `exec.ts` and `queue.ts` at this moment):
      - a 462 is "the bank is full": the character keeps what does not fit and goes on, the planner answers
        it (tidy, then buy); it never blocks a target for it;
      - **the tidy-up first**: gear that no fighter's solve picks at its level or any level ahead, that no
        open objective and no recipe asks for, is recycled as a planned step (reserved like any withdrawal);
        the materials that come back are stock;
      - **then an expansion**, when fewer than 10 slots are free and the tidy-up has nothing left: at most
        60,000 gold each and never below the gold floor (Alex, 2026-11-20: the next expansion costs 28,000
        today, so the chat's first 30,000 was too low and "the limit must be higher"; 60,000 is the start, his
        to move when
        he has seen the prices). Above the cap it is not bought and says so, with the price, where Alex sees
        it. Every purchase is logged with its price and the next one's;
      - printed for the stop rule: the price ladder (the docs' formula, or the live `next_expansion_cost`),
        the slots by kind (gear, materials, consumables, currencies, the rest) and what the tidy-up frees;
      - sap: nothing an open recipe can use is on the merchant's sell list, and `stock.ts available` stops
        subtracting a sell floor;
      - the branch `rework` and the first push (decision 38).
    - Until then seven slots are free. Alex was told that, if the number climbs before 015 is in service, one
      expansion bought by hand in the game's own client (a character on a bank tile) gives twenty slots and
      shows him the price.
40. **Report 014 accepted (2026-11-20, evening).** Checked in the chat: the commits in `.git/logs/HEAD`
    (`938d11f`, `4f2f589`, `6fd2f0f` Rework notes, `edaaf23` 014; `docs/rework.md` was last written at 15:01 UTC,
    so `6fd2f0f` carries decision 39 too); `src/plan/planner/consumables.ts`, `compile.ts` and `stock.ts` read
    in full; `decide.ts` (`fightPlan`, `levelCand`); in `src/state/queue.ts` `takeOf`, `ranDry`, `keepOf`,
    `ctxOf` and the fight and gear cases; `exec.ts` (`bankOff`, `healOnce`, `fightRound`); `jobgear.ts`
    (`jobGear` with `planned`, the reset's stash, the top-up and trim); `src/state/planner.ts` (`worldOf`,
    `bagsOf`, `next`); `src/plan/consumables.ts` (`healingFoods`, `foodQuantity`); `used` in
    `src/sim/combat.ts`. They are as the report says. Not checked there: `reach.ts`, `supply.ts`, `forward.ts`,
    `events.ts`, `eventorders.ts`, `bis.ts`, `config.ts`, `gear.ts`, `cost.ts`, the check script, the scenarios,
    the check runs, the typecheck, the build (Claude Code ran them). **Engine change: Alex was told to restart
    the service on 2026-11-20 (evening)**; the log's tail at 18:13 UTC still carried `[wj59]` (First, Fourth and
    Fifth on coal, Second on birch, Third on nettle). The next look at the log confirms the restart and reads
    acceptance step 7. The report has no decision for Alex; agreed. The readings, as the chat takes them:
    - **Two defects found in the chat's read, neither covered by a scenario; both go to the head of 015.**
      - *Planned food has no bag cap.* `fightTake` plans `ceil(units a kill x kills x 1.2)` of the food and the
        reset withdraws `min(short, banked, freeSpace)` until the bag is full (`src/state/queue.ts:519-528`).
        The old path capped a restock at a third of the bag (`src/plan/consumables.ts foodQuantity`). A bag is
        100 + 2 a level (Fifth banked 144 items at combat 23). 147 units for 122 wolf kills leave three slots:
        the drops send the fighter to the bank every few kills. A plan above the bag (two or three units a
        kill: cooked chicken, 80 HP, against 184 lost) fills it whole; `fightRound` then calls `bankOff` with
        the food protected, it throws "inventory full of protected working stock" (`exec.ts:61-63`), the step
        does nothing and its target is blocked for 6 h. Nothing is lost by it. Repair: a step's kills are
        capped by the food its bag carries (a third of the bag), as they are by a potion stack.
      - *The food in the plan is the best-healing one in stock, whether or not it fits the fight.* `poolFood`
        returns the first of `healingFoods` (highest heal first) with any stock, and `fightTake` takes
        `floor(lost / heal)` units a kill: with one apple pie (320) or cooked porkchop (225) in the bank a
        fight that loses 184 plans no food and rests, whatever lesser food the cook banked for it. `foodFor`
        (the need) judges each food on its own, so the cook makes food that is not eaten until the bigger one
        is gone. Repair: the food in the plan is the best in stock that the fight's loss covers at least once.
    - **87 leans on event fights.** A is 19 points above row E; the two apparitions (gathers) were 7 of report
      013's 15. A trip takes at most one stack of a potion (`takeOf`): 16 kills of the full moon vampire (6 + 6
      a kill), 9 of an ogre or a lizard (11 + 11), 7 of a demon (13 + 13) a spawn, and the forward model
      credits the member's whole share of the hour (the report's own note). The event fights' points and the
      gold set behind them are optimistic by that factor until a trip carries more.
    - **A fight step is a stack long**: `fightTake` caps the kills at `floor(100 / (units a kill x 1.2))`, 16
      at the rat's 5 + 5, a quarter of an hour, then a bank reset; the forward model has the same cap, so the
      replay pays it. Potions beyond a stack could ride in the bag and be equipped when the slot drains, with
      no bank trip; the same lifts the trip's cap. For the round before the first event fight members (about
      day 15), with the first potion steps' samples in hand.
    - **Run dry is "none left"**: `ranDry` is true at zero of a planned code, and the live gate takes a worn
      potion as inexhaustible (`combat.ts:438-442`: `used` knows no stock), so a step whose fights drink more
      than planned + a fifth fights its last kill short of potions: a possible loss and the walk from spawn,
      then the step ends. Left as it is.
    - **The replay check stands at its backstop**: 1,716 s of 1,800 (the rows run side by side; row D alone
      1,689 s, row A 1,539 s). 015 gives it room (a higher backstop; rows D and F on request).
    - **What the round bought**: 10 points at the deadline and combat 40 three to six weeks earlier, which is
      what the layers behind keys and tolls need. What it did not: the hours. Half the season still goes into
      ingredients; the levers left are the stock of by-products (the fishing objectives' algae), a trip and a
      step that carry more than a stack, and gold (open question: the Grand Exchange).
    - **The order stays**: 015 the bank, with the two food repairs and the check's backstop riding along; 016
      the journal; 017 keys, tolls and what is spent.
    - **The bank stood at 102 of 110 on the night of 11-20 to 11-21** (Alex; 103 at midday): eight slots free
      with nettle already coming in, so nothing is bought by hand. The log's tail at 23:30 UTC on 11-20 still
      carried `[wj59]`: not restarted yet. 015 is written once the restart shows in the log, so that the first
      hours of 014 in play are in the task.
41. **Task 015, settled in the chat** (2026-11-21, night; in the task file as "What is settled"). The restart is
    confirmed: `[tdhi] server start` at 23:32:54.550 UTC on 11-20, all five steps re-attached (`lvl:mining:35`
    for First, Fourth and Fifth, `ach:intermediate_lumberjack:0` for Second, `lvl:alchemy:30` for Third);
    `[wj59]` wrote its last line at 23:32:31.965. No decision of 014's code was seen yet (the re-attached steps
    are 175-181 gathers each); 015 reads the first hours. Read in the chat for the task: the state of 23:32:55
    UTC (above, "How we work"), `src/api/client.ts` (the retries), `loopkit.ts depositAll`, `runLoop`'s error
    path, the `recycle` item, `src/plan/events.ts` (the sell floors), `scripts/check.mts`.
    - **The bank at 23:32:55 UTC**: 102 codes of 110 slots, three expansions bought, the next 28,000 gold,
      231,984 gold. About 45 codes are gear; copper, wooden, leather and iron pieces of level 1-10 lie there in
      5-24 copies each while the fleet wears adventurer and steel sets at combat 22-25. Cooked food: 4 cooked
      trout and nothing else, so by `poolFood` no fight that loses under 225 HP eats (decision 40's second
      defect, live from the first kill step). 240 air boost potions (the alchemy levels' by-product) hold a
      slot; 575 sap, of which the merchant's order would sell 275. Points: 26.
    - **A slot is a code**, so a tidy takes a code whole: every copy is recycled, by a character that may
      recycle it, as a planned step. Outdated = recyclable, ten levels below the lowest combat level, worn by
      nobody, picked by no solve the planner makes today, used by no recipe and asked for by no bill.
    - **Tidy below 15 free slots, buy below 10 when nothing is left to tidy**; an expansion at most 60,000 gold
      and never below the gold floor; above the cap one line a day says so. With no slot, no tidy and no gold,
      a step that would bank a new code is no candidate and nobody is paused.
    - **A 462 keeps what does not fit in the bag and goes on**, for every character; the planner hears of it
      and never blocks a target for it.
    - **The standing order sells nothing a recipe uses**, and `stock.ts floor` is the gold floor alone.
    - **Food**: a step's planned food is at most a third of the bag and its kills are capped by it; the food
      in the plan is the best in stock that the fight's loss covers once.
    - **The replay check**: a 2,700 s backstop; rows D and F only on request.
    - **The branch `rework`** is created by 015 from `main` at `edaaf23` and pushed; `main` is not moved.
    - Seen in the state, for 015's read: `src:ogre_skin@Fifth` blocked at about 22:41 UTC on 11-20 for "lost 2
      fights in a row" (013's code); the record of `validate.ts` holds ogre and vampire fights lost with 1-5
      potions drunk against 7-9 predicted, the slot's stack running out inside the fight. Under 014 a step ends
      by its kills with a fifth of its potions left; 015 counts such losses since the restart.
    - Guesses of the chat: the thresholds 15 and 10; the level margin of ten; "no solve today picks it" as the
      test of use (a piece's element may fit a monster the fleet meets later; Alex's "it is made again" covers
      it).
42. **Report 015 accepted (2026-11-21, morning).** Checked in the chat: the commits in `.git/logs/HEAD` (`1b80879`
    Rework notes, `e66621e` 015: bank), `HEAD` on `rework`, `refs/remotes/origin/rework` at `e66621e`, `main` still
    at `edaaf23`; `src/plan/planner/bank.ts` and `stock.ts` read in full; `loopkit.ts` (`freeSlots`, `noSlotFor`,
    `deposit`, `depositAll`); `exec.ts` (`bankOff`, the guard in `gearSwapStep`, the swap's deposit); in
    `src/state/queue.ts` the `deposit-all`, `recycle` and `expand` items, the reset's food cap, the claim's deposit
    and `runLoop`'s `bankFull`; `src/state/planner.ts` (the no-block after a refusal, the hook, `bankCheck`, the
    `bank` class, the boot call); `decide.ts` (the tidy first, the stuck filter); `compile.ts` (the tidy's items);
    `src/plan/events.ts` (`merchantOrder`); `consumables.ts` (`poolFoods`, `poolFood`, `fightTake`, `useOf`). They
    are as the report says. Not checked there: `reach.ts`, the core's `events.ts`, `config.ts`, `types.ts`, the
    check script, the scenarios, the fake, the check runs, the typecheck, the build (Claude Code ran them).
    **Engine change: Alex was told to restart the service on 2026-11-21 (morning)**; the log's tail at 08:36 UTC
    still carried `[tdhi]`. The next look at the log confirms the restart and reads the report's acceptance step 7.
    - **The bank stood at 106 of 110 at 08:36 UTC** (the state's copy; gold 232,916): four free slots under 014's
      code, which meets a 462 with a pause and a 6-hour block. New codes since the night: health splash potions
      (94), a full moon vampire cape, rat hide, a golden egg, a sunflower. After the restart the running steps
      re-attach, so the first tidy step comes at the first crafter's step end (Fourth at about 09:10 UTC, Second
      09:25, Third 10:00, by their paces at 08:36). From four free the tidy needs eleven slots net: about 13-15 of
      the 22 outdated codes.
    - **Sap: 575 at 23:32 UTC on 11-20, 303 at 08:36.** Not traced in the log; it fits the old order selling down
      to its floor of 300 once more, plus three from the birch. 015 ends that.
    - **The report's decision 1 (gear with a rare ingredient is not recycled) is Alex's** (what is destroyed for
      good): asked on 11-21 with the default "keep the rule". Today it holds one slot (the wooden staff ×2). The
      default stands until he answers.
    - **Its decision 2 (the cap) needs nothing today**, and it is the answer to Alex's "at which point to stop":
      the ladder doubles (3,500 · 7,000 · 14,000 · 28,000 · 56,000 · 112,000 · 224,000); 60,000 buys two more
      (150 slots, 84,000 gold); the third costs 112,000 and the model wants it about mid-December. Before that 017
      decides what non-gear stock goes (58 of the 102 codes of 11-20 were not gear).
    - **The replay moved and the moves are not attributed**: A 87 → 86, B 94 → 90, C 77 → 78 (the sell floor,
      shown), F 86 → 91, D and E as they were; in row A First (the cook) reaches combat 40 on day 71.8 instead of
      40.0, in row B it never reaches 30. Not held against the report: a few points between runs is the greedy's
      path (decision 30 has the same), and the rows' differences are what is read. For the next replay round
      (017): why B fell with consumables free, and First's road.
    - **Found in the chat's read** (none of it holds the restart back):
      - After a 462, `deposit()` sets the local `slots` to the codes the engine knows, and nothing reads
        `/my/bank` again until an expansion or a restart: the count can stay a slot or two under the real one
        (the safe side), and "of N slots" in the bank's lines is then that number. One read after a 462 ends it.
      - `planMake`'s odd ingredient (the report's note) bit again under 014's code: `ach:alchemist:2@Third` was
        blocked for 6 h, "no Nettle Leaf (need 2) for Health Splash Potion", until 08:33 UTC on 11-21. Twice in
        a day: the repair rides along in 016.
      - A tidy's why counts the codes that go, not the new codes that come back ("frees 3" can be 2 net).
      - A tidy step has no reset, so it starts with the last step's bag (a level step leaves its ore there); the
        `recycle` item banks off when the bag is full (`src/state/queue.ts:361-368`). No scenario runs that.
    - **The order stays**: 016 the journal, written once the restart shows in the log, with the boot line and
      the first tidy steps read; 017 keys, tolls and what is spent.
43. **Task 016, settled in the chat** (2026-11-21, morning; in the task file as "What is settled"). The restart
    is confirmed: `[lxra] server start` at 08:49:13.136 UTC, all five steps re-attached (`lvl:mining:35` for
    First, Fourth and Fifth, `ach:intermediate_lumberjack:0` for Second, `src:nettle_leaf` for Third); `[tdhi]`
    wrote its last line at 08:48:52.584. The boot's bank line (08:49:17.778): 106 of 110 slots, 4 free, the next
    expansion 28,000, gold 232,916, 24 outdated codes. No decision of 015's code was seen (the tail ended at
    08:51:42; the first crafter's step ends at about 09:10): 016 reads the first tidy steps.
    - **Alex on report 015's decision 1 (2026-11-21): gear with a rare ingredient is kept "for a while"; decided
      later.** The rule stays (`autoRecyclable`); the question comes back with 017, when more than the wooden
      staff falls under it.
    - **The raw log goes into hourly files after all** (decision 37 said a file a day, and that hourly files do
      not help): the chat can copy a file of about a megabyte to its own machine and search it there, as it did
      with the state on 11-21; a day of raw log is about 21 MB and may not copy. `logs/dev.log` gets no more
      lines and stays as the archive.
    - **The journal is written by the runtime from what the engine knows**, one JSON record a line, a file a
      day; the plain `plan` lines stay in the raw log. Where a step's seconds went comes from one meter on every
      action's echo (the cooldown's seconds by its reason), cut at step and interrupt boundaries.
    - **A status file every minute, a World snapshot a day**, and a reader (`npm run journal`) that prints what
      each task's "read the log" section printed; from 017 on that section is the reader's output.
    - Riding along: a craft step planned in whole runs (`planMake`); one read of the bank after a 462; an `api`
      line's body cut at 600 characters; and one question with a conditional repair: whether `bankCheck`'s
      "something is left to tidy" (`tidyVerdicts` with no name) can hold while no character's `tidyStep` takes
      the code, in which case no expansion would ever be bought.
    - **Seen in the boot line, for 016's read**: Wooden Shield ×5 and Iron Armor ×8 are named outdated; report
      015's table (the bank of 23:32 UTC) kept both for a solve (the_reaper, First and Second). The verdicts move
      with the solves. If a piece goes today that a solve picks tomorrow, gear by need makes it again (Alex's
      rule); how often that happens is what the journal's `step` records will show.
    - Out of 016: deleting old logs, any UI for the journal, an alert when the service stops, a replay started
      from a snapshot (the Lab and the outlook take that), the replay's unexplained moves of report 015 (017).
44. **Report 016 accepted (2026-11-21, midday).** Checked in the chat: the commits in `.git/logs/HEAD` (`f3ce840`
    Rework notes, `c8cbd78` 016: journal, 10:22 UTC), `HEAD` on `rework`, `refs/remotes/origin/rework` at
    `c8cbd78`, `main` still at `edaaf23`; read in full: `src/lib/journal.ts`, `src/lib/devlog.ts`,
    `src/api/actions.ts`, `src/server/main.ts`, `src/state/planner.ts`, `docs/journal.md`; in
    `src/state/loopkit.ts` `deposit` and `readBankAfter462`; in `decide.ts` `planMake`; in `bank.ts` `tidyStep`
    and `tidyLeft`; in `src/state/queue.ts` the five places that hand the journal a record; the cut in
    `src/api/client.ts`. They are as the report says. Not checked there: `eventorders.ts`, `scripts/journal.mts`,
    the harness, the scenarios, the fixtures, the check runs, the typecheck, the build (Claude Code ran them).
    **Engine change: Alex was told to restart the service on 2026-11-21 (midday)**; the log's tail at 11:37 UTC
    still carried `[lxra]`. The next look confirms the restart from `logs/status.json` and the day's journal
    (the report's acceptance step 8).
    - **What the live path gained, and why it is safe to load**: `act()` calls the meter around every action;
      `meterStart` reads the queue's head with optional chaining and `meterEcho` is caught, so the meter cannot
      fail an action. Every writer is caught (`journal`, `writeStatus`, `writeWorld`, devlog's flush). `npm start`
      runs on port 5173, so the files go under `logs/`; another port writes under `logs/port-<N>/`.
    - **015 holds in play** (the report's section 1): six tidy steps by Fourth and Second from 09:13 to 09:36 UTC,
      14 codes and 99 copies recycled, 4 → 15 free slots; no 462, no expansion, no sale since the restart. Ten
      outdated codes are left, all gearcrafting (Third's), for the next time fewer than 15 are free. The 355 sap
      went to the Timber Merchant at 08:12–08:17 under 014's code; 015's rule has held since.
    - **The replay**: A 86, B 90 → 94, C 78 → 73, E 68. The only change that reaches a replay is `planMake`'s
      whole runs; why C lost five points was not decomposed. It joins the replay questions of decision 42 (row
      B, First's road) for 017.
    - **Found in the chat's read** (none of it holds the restart back):
      - **`tidyLeft` can say "nothing left" while the others still have tidy steps.** `tidyStep` gives nobody a
        step while another character's tidy step runs (`bank.ts`, its second line), so during a character's
        last tidy step, once its copies have left the bank, `tidyLeft` is false whatever the others could
        recycle. With fewer than 10 free, a heartbeat inside those minutes buys an expansion early (28,000 now,
        56,000 next, both under the cap). Before 016 the test without a name stayed true there. Today it cannot
        bite: only Third has codes left. Repair in 017: a tidy step in flight counts as "something is left".
      - `statusNow()` builds the status outside any catch (`planner.ts`, the argument of `writeStatus`). It is
        the last line of `start` and of `endRecord`; a throw there would reject `next()` after the step's `end`
        record and before its block or sample, and the next tick would decide again. Nothing in it is known to
        throw (the scenarios run it at every step and end, events included). A try around it costs nothing: 017.
      - `status.json` is replaced by a rename. On Windows the rename fails while another process holds the file
        open; the write is dropped and the next minute's goes through. A reader that sees a status two or three
        minutes old should look twice before calling the service down.
      - The raw sink remembers the directories it made. A `logs/raw/<day>` deleted while the service runs loses
        that day's later lines until the restart. Nothing deletes there today.
    - **For 017, from the report's notes** (the executor's two defects were read from the order of actions,
      which the journal does not keep and the raw log does):
      - First's `ach:the_reaper:1@First#2` (01:02 UTC) banked the potions it had planned and already wore, and
        fought without them;
      - Second's full moon trip (01:12 UTC) planned 100 + 100 potions and 72 trout, took 54 and 9, ran dry after
        12 fights and brought one cape of the four it went for;
      - a tidy step's `units` is its last code's count; the verify skill still names `logs/dev.log`.
    - **How the chat reads from now on**: `logs/status.json` (what each character is on, the bank, the blocks),
      `logs/journal/<day>.jsonl` (about 134 kB a day), `logs/world/<day>.json`, and an hourly raw file
      (`logs/raw/<day>/<HH>.log`, about 0.9 MB) when the order of actions matters. The schema is
      `docs/journal.md`. A task's "read the log" section is the output of `npm run journal`.
    - **The order stays**: 017 keys, tolls and what is spent, written once the restart shows in the journal.
45. **Task 017, settled in the chat** (2026-11-21, early afternoon; in the task file as "What is settled"). The
    restart is confirmed from the new files, read in the chat: `logs/journal/2026-11-21.jsonl` starts with
    `boot` at 11:43:34.391 UTC, run `0gpn`, commit `c8cbd78…`, branch `rework`, all five steps re-attached
    (`lvl:mining:35` for First, Fourth and Fifth, `ach:the_reaper:1` for Second, `ach:intermediate_alchemist:0`
    for Third); the bank's boot record: 95 of 110 slots, 15 free, gold 240,489; `logs/status.json` a minute old
    at 11:59 UTC with all five steps; `logs/raw/2026-11-21/11.log` and `logs/world/2026-11-21.json` (88 kB)
    exist. The first `end` records are `partial`, as designed.
    - **Alex on the Grand Exchange (2026-11-21): yes to reading it, and to reading it regularly** ("about every
      ten minutes, to collect prices in the logs for an analysis in a few days"). 017 adds a standing poll of
      `GET /grandexchange/orders` into `logs/market/<day>.jsonl` and a reader; one read of the orders and of
      the seven-day history of the consumables and their ingredients goes into the report. Nothing is bought or
      sold there; buying is Alex's decision after the analysis.
    - **What 017 opens**: the nine conditional transitions (five keyed, three paid, one that wants a carried
      item) and the tiles with conditional access, for the core, the forward model and the runner; bosses and
      raids keep their gates. The bank held 24 lich tomb keys and 584 tasks coins at 11:43 UTC; `tasks_farmer`
      is done, so the Tasks Trader is open; `clean_the_lab` and `secure_the_island` stand at 0.
    - **What is spent**: fares from `available("gold")` (the 20,000 floor), priced in the score at
      `config.goldPerHour` 300 (design D.2); tasks coins on an objective's own material and, if it falls out of
      the same change, on a needed gear piece's material, down to a floor of 50 coins; every unit spent is a
      `spend` record. `config.tolls` 0 is report 016's model, for a replay row that must end at 86. Buying a
      material for gold from an NPC stays out; the report lists what would pass.
    - **Seen in the journal's first hour, and riding along**: First ran two kill steps of one vampire each
      (11:45 and 11:49 UTC; 263 s and 231 s for a fight of about 40 s) because Second's step held 84 of the
      minor health potions: a kill step the stock caps below a third of its chunk is no candidate. The same
      step's `wear` named steel battleaxe, iron armor and earth rings and its `end` withdrew battlestaff,
      mushmush jacket, a life ring and a water ring: the set a `pl:` fight step wears becomes the step's
      `wear`. With them: `tidyLeft` while a tidy step is in flight, a try around the status, the event trip
      that took less than it planned, a tidy step's `units`, the verify skill's log name (decision 44).
    - Read-only in 017, for Alex's later decisions: the bank's non-gear codes that nothing uses, and the gear
      kept only by the rare-ingredient rule (decisions 42, 43); First's hours in row A (decision 42).
    - Out of 017: any Grand Exchange purchase or sale, gold purchases from NPCs, group boss fights, raids,
      `use` objectives, selling bank stock.
46. **Report 017 accepted (2026-11-21, late afternoon).** Checked in the chat: the commits in `.git/logs/HEAD`
    (`1223803` Rework notes, 12:16 UTC; `b322195` 017: keys and tolls, 16:04 UTC), `HEAD` on `rework`,
    `refs/remotes/origin/rework` at `b322195`, `main` still at `edaaf23`; read in full: `src/state/market.ts`;
    in `src/api/client.ts` `getAllPages`; in `src/state/loopkit.ts` `freeBack`, `mayFor`, `moveTo`, `nearest`,
    `depositAll`; in `src/state/queue.ts` `plannedSet`, `keepOf`, the `fight` case and the reset's take loop
    (the fares). They are as the report says. Not checked there: the core (`reach.ts`, `decide.ts`, `supply.ts`,
    `forward.ts`, `events.ts`), `exec.ts`, `jobgear.ts`, the harness, the scenarios, the check runs, the
    typecheck, the build (Claude Code ran them). **Engine change: Alex was told to restart the service on
    2026-11-21 (late afternoon)**; `logs/status.json` at 16:39 UTC still carried run `0gpn`, commit `c8cbd78`
    (all five running: three on birch wood for intermediate_lumberjack, Third on nettle, Fifth on gold ore;
    bank 93 of 110, gold 240,836; nothing blocked). The next look confirms the restart from `logs/status.json`
    and the day's journal (the report's acceptance step 8).
    - **016 holds in play** (the report's section 1, 11:43–15:10 UTC): no pause, block, flap, defect or server
      error; the two-a-run craft steps did not pause (142 of 142, 4 of 4).
    - **What changes in play after the restart**:
      - tasks coins are spent on crystals for needed gear, down to 50 coins (584 banked): today's needs are a
        skull ring for First, Third, Fourth and Fifth (16 coins a piece) and six pieces for Second (8–16
        each), about 150 coins;
      - the boat (2,000 gold a round trip) and the Enchanted Forest (5,000) are open to the plan from bank gold
        above the 20,000 floor; nothing behind them is a target today (combat 40–55 or a gathering skill of
        50), so no fare is expected for weeks;
      - a `pl:` fight step wears its planned set; no kill step for fewer than five kills and a third of its
        chunk; an event trip plans what the bank holds;
      - the market poll: 10 requests every ten minutes into `logs/market/<day>.jsonl`.
    - **The replay**: A 88, B 121, C 108, E 62, G (`config.tolls` 0) 86. **A replay number carries a few
      points of noise**: the solve caches make a row's path depend on what else is solved while it plays
      (016's own code ends at 86 or 89). Differences of two or three points between reports are not read as
      results any more; the repair (a replay that does not depend on the order of solves) goes into the
      clean-up, before the Lab stands on it.
    - **What the replay says**: the opened ways are worth 28 points on paper and 2 in row A, because the
      fighters reach combat 40 too late to use them (the boat is first taken on day 64). With consumables
      free (row B) the same ways give 121. **The potions' ingredients are the wall now, about 33 points
      of it**; First, who fishes the algae and cooks, spends 60–98% of its hours on supply from day 20 and
      never reaches combat 40.
    - **The first market read points at the same place**: algae is on sale at 2 gold (3,205 traded in a week
      on the first page alone) against 253 s of the fleet's time a unit — 28 gold for a fleet-hour of it, a
      tenth of `goldPerHour`. Nettle at 7 (680 gold a fleet-hour) does not pass; sap at 4 does (55). Only 86
      algae stood at that ask, so a real supply would be buy orders, which lock gold in a character's
      pocket. Nothing is bought: the poll collects a few days, then the analysis, then Alex decides
      (decision 45).
    - **The sliver rule stays as shipped** (`SLIVER` 5). In the model it costs row E 21 points at most and
      gains row A 11, inside numbers that differ by 9 with the cache order; live, every sliver seen was an
      objective's kill step of 1–4 kills that paid about 110 s of reset and walk for a 40 s fight. Read
      again from the journal after a day: whether a fighter's combat road starves while potions trickle in.
      If it does: the rule for objective and supply kills only.
    - **From the report's notes, for the clean-up or later**: a key is not made by supply (a way whose key is
      not banked stays shut); `mayFor` opens a paid way to any character with the fare in its pocket (nothing
      plans such a trip); `plannedSet` leaves the bag and the artifacts as worn; a kill step has no fixed
      cost in the plan (about 110 s measured); `codeSec` prices a source without asking whether the fleet
      meets its level.
    - **Seen in the chat's read** (none of it holds the restart back): the reset withdraws the fares when the
      bank's whole gold covers them, without the floor — the floor is the plan's (`available("gold")`), so a
      step that passed the plan is paid; `plannedSet` counts a banked piece another step may have reserved —
      the pool is the plan's too, and a piece that is gone falls back to the executor's solve with one line.
    - **For Alex's later decisions, unchanged**: the gear kept by the rare-ingredient rule is three codes
      (wooden staff ×2, iron axe ×5, spruce fishing rod ×5); the bank's unused codes are the 24 lich tomb
      keys, two small bags of gold and seven materials for recipes at crafting 25–35.
    - **The order stays**: 018 the clean-up (with it the service's own checkout, decision 38, and the
      replay's noise), written once the restart shows in the journal.
47. **Task 018, settled in the chat** (2026-11-21, evening; in the task file as "What is settled"). The restart
    is confirmed: the journal's `boot` at 17:01:00.805 UTC, run `qf93`, commit `b322195`, branch `rework`, all
    five steps re-attached (`ach:intermediate_lumberjack:0` for First, Second and Fourth, `src:nettle_leaf`
    for Third, `lvl:mining:35` for Fifth); the bank's boot record 93 of 110, gold 240,836;
    `logs/market/2026-11-21.jsonl` exists (5.2 kB, a whole line by its size); `logs/status.json` rewritten at
    17:08 UTC. Nothing else was in the journal by then: 017's acceptance step 8 is read by 018, section 4.
    - **018 only deletes.** No file under `src/plan/planner/`, `src/sim/`, `src/api/`, `src/lib/` or
      `src/catalog/` changes; the replay must end at 88 / 121 / 108 / 62 / 86 with the same count of invariant
      checks; a surviving scenario's assertions are not edited. Nothing new is drawn.
    - **What goes** (decision 15, and what only it reaches; read in the chat from the import graph of `src/`
      at `b322195`): the hive (`src/state/hive.ts`, `src/plan/hive/*`, its panel); the pins and the training
      loops; the helpers; 🔁; the queue editor and every "+ Queue" button; the old Roadmap
      (`src/plan/roadmap.ts`, `src/state/roadmap.ts`, `src/plan/fleetcheck.ts`, `RoadmapTab.tsx`, its route);
      the gear coverage view (`src/plan/coverage.ts`, its panel); the standing orders and the daily offerings
      trigger of a character that is not the planner's; the item kinds no surviving writer writes (`move`,
      `rest`, `accept-task`, `deliver`, `turn-in`, a `work-task` of its own, `train` of combat, gathering
      or with `for`); their checks and scenarios; the storage keys nothing reads, dropped at boot with a line
      each.
    - **What stays**: the switch per character (off: the queue is emptied and stopped, and nobody writes to
      it); the direct action buttons; the Group fight fold with `prepare`, until the group-fight round; the
      queue table, read-only, with the planner's line; the atlas; the Sim tab.
    - **Between 018 and the Roadmap as home the page has no Roadmap tab.** Fleet is the home; each character's
      step and its why stay in its queue panel. Alex was told.
    - **Inside a function that survives nothing is cut**: the executor's branches that only an old item shape
      reaches (a `fight` without `take`, a `gear` without `wear`, a craft that waits for a hive producer) are
      listed by 018 and decided in the chat after it. The five pairs that exist twice are not merged; each old
      one stays only while a surviving caller calls it.
    - **Changed against decisions 38 and 46**:
      - **the service's own checkout is not in 018** but its own small task later (Alex, decision 38: no
        hurry). Reason: one restart should not bring both the largest deletion and a new way to start the
        service. The sketch for it: a git worktree `live/` inside the project at the commit the planning chat
        names in a file at acceptance; state (`.ammo/`, `logs/`, `.env`) stays at the root; Alex's restart is
        one command that updates `live/`, builds and starts;
      - **the replay's noise is not repaired in 018.** Read in the chat (`reach.ts cached`, `lookup`): the
        solve caches serve a pool from a result solved on a larger pool, by design, for speed (the solve is
        the dearest part of a decision and the replay already takes 2,058 s of its 2,700 s). An exact cache is
        a question of hours of replay, not a line. It goes with the Lab: there the band is measured (the same
        row played under several cache orders) and shown beside every number, or the cache is made exact if
        the time allows. Until then a difference of a few points between two replays is not a result.
    - **The order after 018**: 019 the Roadmap as home with a cut-down outlook → the Lab (decision 36) → group
      boss fights. The service's own checkout when it fits; the market analysis after a few days of
      `logs/market/`, then Alex's decision about buying.
48. **Report 018 accepted (2026-11-21, late evening).** Checked in the chat: the commits in `.git/logs/HEAD`
    (`d9739a2` Rework notes, 17:12 UTC; `e68045a` 018: clean-up, 18:21 UTC), `HEAD` on `rework`,
    `refs/remotes/origin/rework` at `e68045a`, `main` still at `edaaf23`; the tree of `src/` (89 files: no
    `plan/hive/`, no `state/hive.ts`, no roadmap, fleetcheck or coverage module, none of their panels;
    `plan/objectives.ts` is the moved file); read in full: `src/state/sync.ts` `dropOld` and `boot`,
    `src/state/queue.ts` `loadStored` (`GONE_KINDS`, `goneTrain`), `src/state/store.ts`,
    `src/plan/planner/compile.ts`, `config.ts`, `types.ts`. They are as the report says. The one place a
    deletion could have reached the planner's own items: `goneTrain` drops a stored `train` whose skill is
    not in `CRAFT_TRAIN_SKILLS`; the planner writes `train` only for `TRAIN_LANES`, the same four skills
    (weaponcrafting, gearcrafting, jewelrycrafting, cooking), so no `pl:` item goes at boot. Not checked
    there: the rest of the diff, the checks, the typecheck, the build, the greps (Claude Code ran them).
    `package.json`: `npm start` is `vite build && node scripts/serve.mjs`, so the restart builds the page too.
    **Engine change: Alex was told to restart the service on 2026-11-21 (late evening)** and to reload the
    page after it (a tab of the old build calls functions that are gone); `logs/status.json` at 18:37 UTC
    still carried run `qf93`, commit `b322195` (all five running: First, Second and Fourth on birch wood for
    intermediate_lumberjack, Third on nettle, Fifth on gold ore, mining 30; 28 points; bank 93 of 110, gold
    240,836; nothing blocked). The next look confirms the restart from `logs/status.json`, the day's journal
    and the boot hour's raw log (the report's acceptance step 8).
    - **The gate**: 82 checks, 82 ok (90 less nine deleted, plus `cleanup-boot`; `repeat-spin`, the last
      known defect, went with 🔁); the replay to the digit — 693,681 invariant checks, 88 / 121 / 108 / 62 /
      86; nothing under `src/plan/planner/`, `src/sim/`, `src/api/`, `src/lib/`, `src/catalog/` changed.
    - **What went**: 20 modules whole (4,929 lines), 1,485 lines net out of 21 surviving files, four checks
      and five scenarios. `src/` is 89 files and 20,700 lines against 109 and 27,114 (−24%).
    - **What the restart does**: three raw lines at boot (`boot: dropped ammo:v1:hive`, `…offeringsDaily`,
      `…ammo:v1:state's pins`); no queue item is expected to go (all five queues hold `pl:` items of
      surviving kinds); the five steps re-attach.
    - **What the page is until 019**: Fleet · Character · Bank · Items · Monsters · Achievements · Map · Sim.
      No Roadmap tab, no hive, no pins, no queue forms. The tab asks the service for the direct actions, the
      reads, the 🧭 switch, an owned character's offering interrupt and the Group fight's `queuePrepare`;
      nothing in it writes a queue.
    - **What moves in play**: an owned character's offering interrupt comes from the planner's five-minute
      tick, so up to five minutes after 00:05 UTC (the old 00:05 trigger is gone). Nothing else.
    - **Where the task file was wrong**: `scripts/fixtures/roadmap-fleet.json` is `check-planner`'s too
      (its bank of 2026-11-17); it stays.
    - **Seen in the chat's read** (none of it holds the restart back): the reflog has a `reset: moving to
      HEAD` at 17:46 UTC between the two commits that the report's command list does not name (a plain
      `git reset` or a stash; the committed tree is what counts, and the gate's last runs are on it by the
      report); the report itself is inside the task commit, against "the report last, after the commit"
      — the task file asked for both, the next one asks for one; `package.json`'s description still names the
      hive.
    - **017 in play so far** (the report's section 4, 17:01–18:19 UTC): only gathers; no pause, block, flap,
      defect or server error; the market file has a whole line and one every ten minutes (10 pages, about
      960 orders a read). Nothing spent, no kill step yet: the Spent table, the sliver rule and a fight
      step's `wear` are still unread (open question).
    - **The branches only an old item shape reaches** (the report's table: a `fight` without `take`, a `gear`
      without `wear` or `reset` or with a frozen `desired`, a craft with `wait` or quantity 0, a `sell`
      without `partial`, an item pinned to a tile, a `train` with `for` or with helpers running, a `train`
      of combat, an items `task-loop`): **not cut now, and not as a task of their own.** The harness writes
      several of these shapes by hand to test the runner, and `desiredForJob` without `wear` is the
      planner's own fallback. Each is cut when its function is next opened; the first occasion is the
      group-fight round, which opens the runner anyway. The same for `PlannerState.optedOut` (the core's
      type), the unused exports of the report's notes and ⏹ for a running `prepare` of a character that is
      off.
    - **The order stays**: 019 the Roadmap as home with a cut-down outlook, written once the restart shows
      in the journal → the Lab → group boss fights. The service's own checkout when it fits; the market
      analysis after a few days of `logs/market/`.
49. **Task 019, settled in the chat** (2026-11-21, night; in the task file as "What is settled"). The restart
    is confirmed: `logs/status.json` and the journal's `boot` at 18:47:57 UTC, run `k66s`, commit `e68045a`,
    branch `rework`; the raw log's boot (`logs/raw/2026-11-21/18.log`) has the three `boot: dropped` lines
    (`ammo:v1:hive`, `ammo:v1:offeringsDaily`, the state's pins) and none for a queue item; all five queues
    resumed and all five steps re-attached (`ach:intermediate_lumberjack:0` for First, Second and Fourth,
    `src:nettle_leaf` for Third, `lvl:mining:35@Fifth#6`); the first actions went through within two seconds;
    bank 93 of 110, gold 240,836; 28 points. Still to read (019, section 6): the offering interrupts after
    00:05 UTC, and what 017's step 8 waits for.
    - **The outlook is a child process of the service**, not a cut-down run on its thread: the service hands
      over the World as JSON and takes lines back. That makes the horizon a parameter, so the run goes to the
      deadline (minutes on one core of twelve, below normal priority). "Cut-down" is what it shows, not how
      far it plays: the next three steps per character, what every open achievement waits for, the expected
      completions with dates, the points at the deadline. Cut to 21 days only if a whole run takes more than
      20 minutes (019 measures; nobody has timed a row since 009's 216–225 s).
    - **One pure function** (`src/plan/planner/road.ts`, new) is what the child, the script `npm run outlook`
      and the checks call; the Lab is the same function with other knobs. The running steps are part of the
      start: one optional parameter of `forward()` seeds what is pending, proven harmless by the replay's
      line; if that is not sound in a few dozen lines, every character decides at `now` as the replay does.
    - **A failing outlook never touches play.** One child at a time; started two minutes after a boot's first
      achievements read, every three hours, 30 s after a config change, and on ↻; killed after 30 minutes.
      `src/server/main.ts` injects the runner, as it does the file sinks, so the harness starts no process.
    - **The forecast is kept**: one journal record a run (`outlook`: expected at the deadline, the next ten
      completions) and a field in `logs/status.json`. A later chat holds it against what happened.
    - **The Roadmap is the first tab and the default route**; Fleet stays as it is, second. Cards: Season
      (points, tiers, days left, expected "by the model"), Now (per character: the step, its why in full,
      progress, the next two steps), The road (expected completions), Open achievements (grouped by what they
      wait for), Blocked, Priorities. Nothing computes in the tab. No chart.
    - **Three knobs and no more**: first, exclude, weight on an open achievement, through `setPlannerConfig`
      (design A.6, H). They act on the live planner at its next decisions; trying a knob without applying it
      is the Lab's. Alex was told.
    - **Not in 019**: "slower than expected" (the journal's samples table has it); a control for roles,
      filler, risk, prices or the deadline; any change to a rule or a constant.
    - **Riding along**: `PlannerState.optedOut` and the unused `PlannerState.outlook` leave the type;
      `package.json`'s description. The rest of decision 48's parked list waits for the group-fight round.
    - **The task file's rules changed against 018's**: the report is written before the task commit and is
      part of it; every command run is listed, git's too; `npm run check -- planner` only if the core changed.
    - **The order after 019**: the Lab (decision 36) → group boss fights. The service's own checkout when it
      fits; the market analysis after a few days of `logs/market/`.
50. **Report 019 accepted (2026-11-21, late night).** Checked in the chat: the commits in `.git/logs/HEAD`
    (`ce2c123`, amended to `ca189c8` Rework notes, 18:56 UTC; `b808b47` 019: roadmap home, 20:29 UTC), `HEAD`
    on `rework`, `refs/remotes/origin/rework` at `b808b47`, `main` still at `edaaf23`; read in full:
    `src/plan/planner/road.ts`, `src/server/outlook-run.ts`, `src/state/outlook.ts`, the runner in
    `src/server/main.ts`, `src/ui/RoadmapTab.tsx`, `scripts/serve.mjs`. They are as the report says. Not
    checked there: the seed line of `forward.ts`, the three new checks, the gate's runs, the typecheck, the
    build, the outlook runs (Claude Code ran them). **Engine change: Alex was told to restart the service on
    2026-11-21 (late night)** and to reload the page after it; `logs/status.json` at 20:50 UTC still carried
    run `k66s`, commit `e68045a` (all five running: First, Fourth and Fifth on the mining road to 35 for
    diamond_in_the_sky, Second on hardwood planks for cabinet_maker, Third crafting 736 minor health potions
    for the_reaper; 29 points; bank 93 of 110, gold 240,836; nothing blocked). The next look confirms the
    restart from `logs/status.json` (its new `outlook` field), the day's journal (an `outlook` record about
    five minutes after the boot) and Alex's eyes on the page (the report's acceptance step 7).
    - **The gate**: 85 checks, 85 ok (82 plus `check-road`, `check-outlook-child`, `outlook-service`); the
      replay to the digit — 693,681 invariant checks, 88 / 121 / 108 / 62 / 86 — so `forward()`'s seed is
      harmless when it is not given; nothing under `src/sim/`, `src/api/`, `src/catalog/` changed.
    - **A whole run from the live World does not fit the service**: 36–38 minutes to the deadline (9,126
      steps) and 2.2 GB at its peak; 21 days take 148 s and 483 MB. So the service's child plays 21 days
      (`HORIZON_DAYS`, `src/state/outlook.ts`), the Season card says "the road is played 21 days only: nothing
      is said about the deadline", and `npm run outlook` keeps the deadline (`--days 21` for the quick look).
      The time per simulated day grows through the run: about 7 s a day in the first three weeks, 30–40 s
      after that; the memory grows with it. For scale: a replay row took 216–225 s at report 009, and
      `check-planner`'s five rows take 2,070 s now (about 7 minutes a row, from the 11-18 snapshot).
    - **The first outlook** (the World of 11:43 UTC on 11-21, to the deadline): 28 points then, **98 at the
      deadline by the model**, bronze (105) 7 short; 59 by 12-12. Two runs in fresh processes give the same
      road line for line. It is the same order of number as the replay's row A (88 from the 11-18 snapshot;
      decision 46's noise applies). Open at the deadline, 112 points: another layer 50, an event 11, use 10,
      a group 9, filler not reached 9, a raid 8, gear 7, unhandled 4 (ultimate_rune), a level 2, does not
      fit 2. Two plateaus without a completion: 01-14 to 01-25 and 01-28 to 02-08.
    - **The first line held against play**: Intermediate Lumberjack was expected on 11-21 at 0.4 d (about
      21:20 UTC) and was completed at 20:27:33 UTC (29 points). Next by the road: Expert Miner 11-22 (1.3 d),
      Intermediate Alchemist 11-23 (1.9 d), Worker 11-23 (2.4 d). The level roads matched to a few minutes;
      the forecast does not see an objective's short tails (1–10 kills) nor the gear and supply steps taken
      around them.
    - **What the runtime's World is not** (the report's finding): it carries `bankSlots` and `bags`, which
      the forward model does not play — played as it is, a tidy step repeats forever. `road()` drops the
      slots and banks the bags' stock. So the outlook never shows a tidy step or an expansion; a character
      that is off is still played (all five are on).
    - **018 in play so far** (18:47–20:52 UTC, the report's section and the chat's read of the journal's
      tail): only gathers and two crafts; no pause, block, flap, defect or server error; the market file has
      a line about every ten minutes. Still unread: the offering interrupts after 00:05 UTC on 11-22 (the
      report was written before then) and what 017's step 8 waits for (nothing spent, no kill step yet;
      Third's potions for the vampire fights of the_reaper are being made).
    - **Seen in the chat's read** (none of it holds the restart back): `waitingOf` files the_reaper under
      "gear (no safe win within ten levels)" while the fleet brews for it (its gear test is the gear alone;
      the Roadmap shows it "in work", so only the group's name is off); the journal's sample
      `craft:hardwood_plank` reads 72 s against an estimate of 309 (mean 38, n 4) — what that estimate
      counts is read with the next journal look; Closing The Gate is on the road for 01-28 while today's
      event verdict says "∞ spawns needed" — today's fighters against the levelled ones of the model, not a
      contradiction, but the first thing to hold against play when a fighter passes the event monsters.
    - **The order changes: the run's speed goes before the Lab.** A Lab whose run takes 36 minutes is not
      something to play with, and the page cannot say what Alex wants to know most (the points at the
      deadline). So: **020 the run's speed and its noise** (where the seconds and the memory go, why a run
      from the live World is five times a replay row, an exact cache or a measured band for decision 46's
      noise; if a whole run then fits a few minutes, `HORIZON_DAYS` goes to 0 and the Season card shows the
      deadline; riding along: `waitingOf`'s group for a target that waits for consumables) → **021 the Lab**
      (decision 36, thin first version) → group boss fights. The service's own checkout when it fits; the
      market analysis after a few days of `logs/market/` (the poll runs since 17:01 UTC on 11-21). Alex was
      told.
51. **Task 020, settled in the chat** (2026-11-21, late night; in the task file as "What is settled"). The
    restart is confirmed: `logs/status.json` and the journal's `boot` at 20:59:30 UTC, run `dxgi`, commit
    `b808b47`, branch `rework`; all five steps re-attached (`lvl:mining:35` for First, Fourth and Fifth,
    `ach:cabinet_maker:0` for Second, `mat:minor_health_potion` for Third); bank 92 of 110, gold 241,836; 29
    points. **The first live outlook**: started 21:01:30 UTC (two minutes after the boot's read), ended
    21:04:31, 180.9 s beside the service (148 s alone), 21 days, 59 expected on 12-12; next by it: Expert
    Miner 11-22 15:54 UTC, Worker 11-23 12:36, Intermediate Alchemist 11-23 13:03, Arachnophobia Conquered
    11-25, The New Bandit 11-26, Intermediate Fisherman 11-26, The Reaper 11-26 20:54, Expert Lumberjack and
    Cabinet Maker 11-27, Expert Alchemist 12-01. The steps went on through the run. Not seen in the chat: the
    page (Alex's eyes).
    - **Exact comes before fast.** While a solve's answer depends on what was solved before it (`reach.ts`
      `lookup`: a pool served from a superset pool's result, 014's potion rules), a change that only saves
      time can still move a replay number, and "the line to the digit" proves nothing. So 020: measure →
      make the run exact → fix the new reference numbers → make it fast against them, every later change
      keeping every line equal.
    - **What exact means**, and the gate proves it from now on: caches off gives the same lines as caches
      on; two runs in one process give the same lines; the replay's rows give the same points in any order.
      The direction: key a solve on what the solver reads and serve only an equal key.
    - **The replay's line changes once**, by design: the new line and the new road from the 11-21 snapshot
      are reported beside the old ones, with where each first parts. The new line is the gate's after that.
    - **The targets**: a whole season from the live World in under five minutes on one core, under 1 GB. At
      most ten minutes and 1 GB → `HORIZON_DAYS` 0, the Season card shows the deadline; otherwise 21 days
      stay.
    - **If exact costs more than today's 36 minutes a season** even after the speed work: the reuse rules
      stay, the speed changes that keep 019's lines stay, and the band is measured instead (said first in
      the Summary).
    - **Read in the chat** (the task file's list, to be checked there): every memo keyed on the World object
      lives for one decision of a forward run; `advance()` makes a new achievements array at every step's
      end, so `targetsOf` is rebuilt at every decision; the solve tables hold up to 16 results a key and
      20,000 keys, each result with its pool and a whole recommendation.
    - **Riding along**: a character that is off is not played; `waitingOf`'s group for a fight won with
      planned consumables (the_reaper); `outlook()` of `forward.ts` goes if unused.
    - **Read-only in 020** (its section 5): every `outlook` record and the road against the `ach` records;
      the offering interrupts after 00:05 UTC on 11-22; 017's step 8 leftovers (the Spent table, slivers, a
      fight step's `wear`); the `craft:hardwood_plank` sample (72 s against an estimate of 309); the bank's
      gold 240,836 → 241,836 between 20:50 and 20:59 UTC with no `spend` record; the market file's gaps.
    - **Allowed for speed only, with identical results**: `src/plan/bis.ts`, `src/plan/jobgear.ts`,
      `src/sim/combat.ts`, `src/sim/stats.ts`. No rule, price, cap or deciding constant moves.
    - **The order after 020**: 021 the Lab (decision 36) → group boss fights. The service's own checkout
      when it fits; the market analysis after a few days of `logs/market/`.
52. **Report 020 accepted (2026-11-22, morning).** Checked in the chat: the commits in `.git/logs/HEAD`
    (`bff5dfa` Rework notes, 21:25 UTC on 11-21; `0bd4b6a` 020: run speed, 08:12 UTC on 11-22), `HEAD` on
    `rework`, `refs/remotes/origin/rework` at `0bd4b6a`, `main` still at `edaaf23`; read in full:
    `src/plan/bis.ts`, `src/state/outlook.ts`, `src/plan/planner/forward.ts`, and of
    `src/plan/planner/reach.ts` the solve cache ("memoised solver calls" to the end). They are as the report
    says. Not checked there: `src/sim/combat.ts`, the checks, the gate's runs, the timings, the build (Claude
    Code ran them). **Engine change: Alex was told to restart the service on 2026-11-22 (morning)**;
    `logs/status.json` at 08:31 UTC still carried run `dxgi`, commit `b808b47` (all five running: First,
    Fourth and Fifth on the mining road to 35, at mining 30, 32 and 32; Second gathering sunflower and Third
    nettle for the potions of one bandit_camp spawn; 29 points; bank 96 of 110, gold 169,488; blocked:
    `lvl:gearcrafting:25@Third` until 11:08 UTC, "not a safe win vs Ogre"). The next look confirms the
    restart from `logs/status.json` and the journal's `boot`, and reads the first whole-season `outlook`
    record (`until` 2027-02-24, its seconds beside the service: seven to ten minutes expected).
    - **A run is exact.** A solve is keyed on what `bestInSlot` reads (`reach.ts solveKey`: the monster, the
      base stats, the candidates per slot after the caps, the worn codes the tiebreak can keep, the ring
      copies, each potion candidate's price) and served only for an equal key; the reuse rules of `lookup`,
      the per-pool answer `fightRec` and `planRec` shared (`answerMemo`) and the bisection's hint are gone.
      Proven three ways, in the gate from now on: the caches off against on (the same lines), two runs in one
      process (the same lines), the replay's rows in two orders and alone (the same points at days 7, 14, 30,
      60 and the deadline).
    - **The numbers moved once.** The replay: `OK (731517 invariant checks, 99 made-up cases; deadline points
      90 / 121 / 108 / 81 / 86)` (was 693,681 checks, 98 cases, 88 / 121 / 108 / 62 / 86). The road from
      `logs/world/2026-11-21.json`: **78 at the deadline** (was 98), 28 completions (37), 7,365 steps (9,126);
      53 at day 21 (59). In the exact road the fleet stands still from 12-24 on (First from 01-09): fallback
      gather, the fighters at combat 23–26, the combat road walled ("no XP source" at 26), every late kill
      waiting for "gear (no safe win within ten levels)".
    - **Where the old 98 came from** (the report's finding): `answerMemo` was keyed on the pool and the key
      string, and `fightRec`'s and `planRec`'s key strings were equal at the character's own level, so
      whichever was asked first answered the other; `safeWin` asks `planRec` first, so `fightRec` (written as
      a search of 6 a slot and 6 weapons) mostly answered with `planRec`'s 3-and-3 set — after 21 days the old
      tables held 21 full results against 14,658 planning-grade ones. The experiment (scratch only): the exact
      tree with `fightRec` at 3 and 3 gives 98 at the deadline, 37 completions, 9,094 steps again, the late
      fights back.
    - **Read in the chat on top of it** (a hypothesis until 021 measures it): `safeWin` is "`planRec` wins in
      expectation and `fightRec`'s set is a safe win". At the character's own level with no extra piece the
      two solves differ only in their caps, and `bisPools`' `rank` keeps the top N of one heuristic order, so
      the 6-and-6 candidates are a superset of the 3-and-3 ones. So **the wider search ends below the set the
      narrower one finds: `bestInSlot` is not monotone in its candidates.** It searches per weapon from the
      empty set, three passes of one slot at a time and the groups; a set that loses scores by the turns it
      survives, and a timeout counts as lost — from the empty set the climb can go to the set that survives
      longest, which is not the way to a win, and more candidates give it more ways there. The replay's first
      parting shows the same in a won fight: the highwayman in 20 turns by the 6-and-6 answer, 18 by the
      3-and-3 one.
    - **Probably the same in play**: Third's pauses of 11-22 — "not a safe win vs Ogre" (05:08 UTC, a train
      loop's drop hunt, blocked six hours) and "not a safe win vs Bandit Lizard" (06:04 UTC, an event trip) —
      are a plan that judged a safe win and an executor's gate that did not; the gate solves for itself
      (`ownedFightRec`'s caps are 12 and 10). To be checked in 021.
    - **The speed.** The season from the fixed file: 2,288 s and 2,091 MB (019's code, beside two runs; 36
      minutes alone) → **419.5 s and 683 MB alone**; the 21 days 152.9 s → 234.4 s and 630 MB (the exact cache
      solves five times as often in a World's first week, almost never once the fleet stands still). The
      five-minute target is not reached. Kept: a set's score once a solve, the candidate heuristic once per
      monster and item, the existence checks of `levelHoursEstimate`, the nearest spot and the toll kept on
      what they read, `MEMO_CAP` 100,000, the tiebreak off the set's key, `simulate`'s opening without a
      `Map`. Taken out for memory: a table of fights across solves (−27% on the 21 days, but 1,047–1,889 MB on
      the season). **`HORIZON_DAYS` is 0**: after the restart the service's child plays to the deadline and
      the Season card shows the expected points there.
    - **The gate got dearer**: `npm run check` 85 of 85 in 366 s; `npm run check -- planner` 4,873 s alone (81
      minutes; 2,070 s at report 019), its named backstop 6,300 s. More than half of the exact cache's solves
      differ from an earlier key only in the worn codes (the solver's last tiebreak).
    - **Riding along**: a character that is off is not played; `waitingOf` says "potions (a safe win once
      they are made)" for the_new_bandit — not for the_reaper, whose death knights (level 28) nobody wins
      within ten levels even with potions; `outlook()` of `forward.ts` is gone; `forward()` keeps the played
      steps only when asked.
    - **The service's child already ran this tree** (it loads the working tree at every run): 00:04 UTC
      (349.5 s, 53 by 12-13), 03:10 (304.9 s, 53), 06:15 (390.8 s, 57), all 21 days (the running service read
      `HORIZON_DAYS` at its start), none failed; the steps went on through each (the longest gap 37 s).
    - **The first hours of 019's code** (the report's section 5): the offering interrupts of 11-22 were
      issued at 00:09:30 UTC (018's tick holds); every `pl:` fight step's `end` withdrew only pieces of its
      `wear` and its planned potions, and no kill step of fewer than five units ran (what 017's step 8 waited
      for: holds); the `craft:hardwood_plank` sample and its estimate count different things (the comparator
      of a stock-fed craft step is its own plan: 75 s a plank planned, 72 measured); the 1,000 gold was
      intermediate_lumberjack's reward, which the service sees at the next boot; the market file has no gap
      over fifteen minutes; Third's re-attached brew paused when the bank ran out of nettle at 640 of 736 and
      the supply came back by itself.
    - **Seen in the chat's read of the journal** (none of it holds the restart back):
      - **The gold fell from 241,836 to 169,488**: Second's merchant interrupt at 22:52:51 UTC on 11-21 sold a
        golden egg (+1,000) and bought five Lost World Maps (75,000 — the standing rule of "Known and
        parked", accepted on 2026-11-18). The journal has no `spend` record for it (the `int-end` record
        carries `gout` 75000), so `## Spent` shows tasks coins only and the report did not see it.
      - **The offerings of 11-22 ended at 6 of 15**: combat open for four characters ("no way to get 6×/8×
        Rat Hide", after 9 to 35 fights), gear crafting open for all five; Fifth's interrupt took 11,147 s
        (5,670 s of it gathering) for one offering, Third's 6,172 s for two.
    - **The order changes again: the fight solve goes before the Lab.** A Lab that compares two runs of a
      model whose fighters stand still for two months compares the defect, and the same solve dresses the
      real fleet. So: **021 the fight solve** (why the wider search answers below the narrower one, measured
      on the World of 12-24; a search that never answers below a narrower one; the planner's `safeWin` and
      the executor's gate on one answer; the wall at combat 23–26 and the road measured again; the reference
      line moves once more; riding along: a `spend` record for a merchant interrupt's gold; read-only: the
      offerings of 11-22, 020 in play) → **022 the Lab** (decision 36, thin first version) → group boss
      fights. The service's own checkout when it fits; the market analysis after a few days of
      `logs/market/`. Alex was told.
53. **Task 021, settled in the chat** (2026-11-22, morning; in the task file as "What is settled"). The
    restart is confirmed: `logs/status.json` and the journal's `boot` at 08:39:05 UTC, run `4zfd`, commit
    `0bd4b6a`, branch `rework`; all five steps re-attached (`lvl:mining:35` for First, Fourth and Fifth,
    `src:sunflower` for Second, `src:nettle_leaf` for Third); bank 96 of 110, gold 169,488 (the boot's `bank`
    record: the expansion's cap 60,000, the next one 28,000); 29 points. The first outlook to the deadline
    started at about 08:41 UTC and was still running at 08:47 (read by 021, section 5). Not seen in the chat:
    the page (Alex's eyes).
    - **Right first, then fast again.** Measure on the untouched tree → repair the search → the new
      reference → speed against it, every later change keeping every line equal (020's method).
    - **Two faults are told apart**: a search fault (the wider caps' set scores lower by `bestInSlot`'s own
      score than the narrower caps' set) and a price fault (it scores higher and plays worse by what the
      planner does with it: food, the log factor, potions a step waits for). Only the first is repaired; if
      the second is the larger part of the wall, the task stops after its table and says so first.
    - **What right means**, in the gate from now on (a new check, `check-solve`, under a minute): the answer
      is a fixpoint (no single slot or group change improves it); caps 6 and 6 never score below 3 and 3, 12
      and 10 never below 6 and 6; on a sample of at least forty fights the answer has the tier (safe, win,
      lost) of the best set known (full enumeration under two million sets, else two hundred starts climbed
      to a fixpoint — once, for the report). The objective for a set that wins does not change; how lost sets
      rank may. 020's three proofs stay green.
    - **The callers keep their caps** (3 and 3, 6 and 6, the executor's 12 and 10). `safeWin`'s shortcut is
      measured: it goes only if a fight that matters in the wall World is lost by `planRec` and won safely
      by `fightRec`.
    - **The planner's solves may stop reading what is worn** (the tiebreak's `keep` term, the worn weapon as
      an option; 58% of 020's solves differed only there), if the road shows no more than one step in a
      hundred swapping a piece for an equal one. The executor's solves keep the term.
    - **Fast again**: the fleet that fights on solves far more (the experiment of report 020: 3,063 s and
      1,384 MB for 96,684 solves). Candidates: the worn codes out of the key, 020's table of fights with a
      compact entry and a cap in megabytes, a heap cap for the outlook child. The horizon's rule is 020's: a
      season of at most ten minutes and 1 GB alone → `HORIZON_DAYS` stays 0, otherwise back to 21, said
      first.
    - **The service's child plays the working tree to the deadline** (`until` comes from the running
      service) and is killed at thirty minutes: 021 works in scratch copies of the tree and brings a state
      in only when its season fits twenty minutes beside the service, or at the end; every `failed` outlook
      of its hours is named.
    - **The reference moves once more**; row G's pin (86) is removed, the row stays in the line. The report
      says whether the fleet still stands still, from which day, and what the open points wait for.
    - **Riding along**: a purchase paid in gold is a `spend` record (`src/lib/journal.ts spent` writes one
      for tasks coins only).
    - **Read-only in 021**: 020's code in play (the outlook records, the road against the `ach` records,
      every "not a safe win" with the plan's set against the worn one); Third's two pauses of 11-22; the
      offerings of 11-22. Read in the chat from `logs/raw/2026-11-22/00.log`: First, dressed by `jobGear`,
      won nine fights against the rat (about 45 s of cooldown each, no hide dropped: 2 of 8 throughout) and
      the gate refused the tenth at 00:27:13 UTC — "no way to get 6× Rat Hide" is `fightRound`'s "no-win"
      (`src/state/exec.ts:507`: the expected fight of what is worn), not a missing source. Whether the worn
      potion stack had run out (47 minor health potions withdrawn; an offering has no answer to "ran dry" as
      a planner's fight item has, `queue.ts:466`) is 021's to read.
    - **The order after 021**: 022 the Lab (decision 36) → group boss fights. The service's own checkout
      when it fits; the market analysis after a few days of `logs/market/`.

54. **Report 021 accepted (2026-11-22, evening).** Checked in the chat: the commits in `.git/logs/HEAD`
    (`4d68298` Rework notes, 08:49 UTC; `2db1053` 021: fight solve, 14:39 UTC), `HEAD` on `rework`,
    `refs/remotes/origin/rework` at `2db1053`; in `src/plan/bis.ts` the ladder, `MAX_PASSES` 50, `STARTS` 3,
    `FIGHTS_CAP` 500,000 and the `worn` option; `HORIZON_DAYS` 21 in `src/state/outlook.ts`; the two `KILL_LOG`
    cases of `scripts/check-planner.mts` printed, not pinned. Not checked there: the gate's runs, the timings, the
    build (Claude Code ran them). The report was first looked for at 14:12 UTC and was not there yet (the second
    planner check ended at 14:17, the commit came at 14:39). **Engine change: Alex was told to restart and did, at
    17:49:00 UTC** (run `0e2f`, commit `2db1053`; the journal's `boot`: five steps re-attached; the first
    `outlook` record 318.1 s, `until` 12-13, 55 expected by then; expert_miner at 18:46:53 UTC against the
    outlook's 18:51:40; 30 points).
    - **Both faults, and neither walled the fleet.** A search fault in 76 of 2,320 cap pairs (one a tier; against
      the best set known 7 tiers and a third of the scores), a price fault in 22 (the solver rests, the planner's
      price eats; 38 after the repair, left alone). The climbs part in the lost tier on sets that survive the same
      number of turns; the wider climb ends in another local optimum, not in a timeout — the chat's reading held in
      its first half only.
    - **The search now**: passes until one changes nothing, the weapon free at the end, the narrower caps' answer
      as one start (nested by construction), three seeded random starts; how lost sets rank did not change (the
      monster's HP left was tried and was worse). **The three guarantees are in the gate** (`check-solve`, 15 s):
      1,740 answers fixpoints, no cap pair below, the 45-fight sample 135 of 135 at the best known tier (the old
      search: 128). A solve costs about 1.6 times the old one.
    - **The wall at combat 23–26 was a place**: the forward model leaves a tolled step's character at its work
      tile and pays the round trip at the end (`forward.ts:194`, `:143`); with 260 gold over the floor and a
      1,000-gold fare back four characters stood on Sandwhisper Isle from 12-24 with no route to a bank or a
      monster. Not repaired (outside what 021 might change); 022 repairs it in scratch, 023 in the tree.
    - **The numbers moved once more.** The replay: `OK (694523 invariant checks, 96 made-up cases; deadline points
      88 / 121 / 108 / 86 / 81)`. The road from the 11-21 file 78 → 82 (the fallback from 12-26, nothing left
      fits); from the 11-22 file 98, 36 completions, the fleet fighting to the end (3,588 s, 561,788 solves); the
      service's run of 12:46 UTC expected 103.
    - **The planner's solves no longer read what is worn** (−72% of the 21-day run; 0 equal swaps in 7,390
      steps); a table of fights across solves in numbers; a 1 GB heap for the outlook child. The season from the
      11-21 file: 411.9 s and 477 MB. **`HORIZON_DAYS` is 21 again**: a live World whose fleet fights on is not
      played to the deadline in the child's thirty minutes. Outlooks of the day: 08:41 and 09:16 UTC killed
      (020's code cannot play the live World in thirty minutes either), 12:46 ended in 1,795.2 s on 021's tree
      beside the planner check, 16:16 killed (the old service still asked for the deadline).
    - **Two pins became prints**: `KILL_LOG_013` and `KILL_LOG` were asserted equal to medians the solver's sets
      moved (0.92 and 1.17). The constants were not 021's to change; they are an open question now.
    - **Not the solver, the runner and the plan** (the report's sections 5 and 6; all 023's): a train loop's drop
      hunt adopts `jobGear`'s brew set and never brews (Third and the ogre: 05:08 and 15:30 UTC, blocked six
      hours each time); an event member's set is solved on a pool with its bag's potions and its `take` withdraws
      the bank's only (Third 06:04; Second 13:15 UTC: "≈37 kills", two minor and 83 small potions taken, the first
      fight lost, the trip over); `eventMembers` booked one Tromatising Mask twice; the offerings stopped on
      drained stacks the memoised set does not see (6 of 15; a rat hide cost 18 wins at the day's drops, 6.5
      potions a win). The atlas is the old solver's (`npm run atlas` was out of scope).
55. **The approach reconsidered; task 022, settled in the chat** (2026-11-22, evening; in the task file as "What
    is settled"). Alex asked whether the whole approach should change: there must be a way to silver; level the
    heroes first and take the achievements faster afterwards? Other variants? The logs are richer now.
    - **Read in the chat from the journal** (11-21 11:43 to 11-22 17:25 UTC, 149.5 character-hours): `level` 76.5 h
      (67.5 h of it `lvl:mining:35`), `supply` 36.9 h (35.2 h for Minor and Small Health Potion), `objective`
      26.2 h, offerings 6.0 h, events 3.8 h; by the meter gather 85%, fight 1.6%; three combat levels in the fleet,
      one point. 24 kill steps: a vampire kill drinks 6–8 minor potions; planned and measured seconds agree on
      steps of ten kills and are twice the plan on steps of one or two.
    - **Read in the chat from the code** (`2db1053`): rule 3's bundle is the nearest gate of a lane
      (`bundle.ts:128-129`); `fit` is yes or no (`decide.ts:245`); gear by need (a) is per fighter on ten levels,
      and a crafter's level road is charged in full to that one need (`gear.ts:127-133`, `:201-205`); a crafting
      level is a candidate only through such a need. So the rule buys cheap points now and under-invests in
      what every later hour would use; with 81 of the open points behind combat 41+ (decision 11) **silver is
      out by today's rule whatever is repaired**.
    - **Told to Alex**: his idea is right in substance — the investment is gear and combat together, not levels
      alone; other ways: buying consumables for gold (row B is the bound, +33), three fighters and two workers,
      the points the code cannot take yet (`use` 10, group bosses 9, gems for spawns). No promise of silver:
      without the raids about 183 points exist, so 158 is nearly everything else and asks combat 45+ around the
      turn of the year.
    - **Alex's answers**: public reads of the leaderboard are allowed for 022; 022 is the experiment, the
      executor's repairs move to 023.
    - **022 changes nothing in the engine**: policies live in scratch trees as config keys that are off by
      default, their patches and runs are kept under `docs/strategy/022/` for 023 to lift. The fixed World is
      `logs/world/2026-11-22.json`; the harness is proven on report 021's road (98, 36 completions, 9,014 steps);
      the stranding is repaired in scratch first (`P0s`), every policy carries it.
    - **The policies**: the spine (`S30`, `S35`, `S40`: what serves a character's combat road is first tier below
      N), the crafters first (`C30`, `C35`), both (`CS`, the leader's pattern), the rule sees every gate (`D1`), a
      crafter's road is the fleet's (`D2`), three fighters (`F3`), consumables free (`B`, the bound of buying), and
      one of Claude Code's own if the leaders show a way the chat did not see. A calendar is never sold for a
      level (the apparitions' gates keep their place). Two stages, every policy in both: 42 days, then the
      deadline. Alex, 2026-11-22: the machine is strong, many runs side by side are fine — the task runs as many
      as there are physical cores less four, under 40 GB together, and the service must not notice.
    - **Read-only beside it**: the leaders (pace over four days against `docs/design/snapshot/`, the order of
      their completions, levels against points, what they wear, how many fight; at most 120 public requests, no
      token); this fleet's hours and every kill step planned against played, with what the executor's faults
      cost a day; what a combat level costs under today's pool and with the crafters at 30 / 35 / 40, and the
      points behind each combat level; the season's consumables in gold.
    - **How far a number is believed** is part of the answer: the points split by what play has shown
      (gathering and crafting; kills fought in play; kills never fought; events; tolls).
    - **The order after 022**: 023 the chosen policy with the executor's repairs and the stranding; then the
      offerings round, the Lab (decision 36), group boss fights. The service's own checkout when it fits; the
      market analysis with 022's section 5.
56. **Report 022 accepted; what the game is played for (2026-11-23, morning).** Checked in the chat: the
    commits in `.git/logs/HEAD` (`1680dda` Rework notes; `7524933` 022: strategy experiment), `HEAD` on
    `rework`, `refs/remotes/origin/rework` at `7524933`; `docs/strategy/022/` holds `policies/` (11 patches),
    `runs/` (36 files), `tools/`, `sec3.json`, `snapshot/`; `runs/P0.jsonl`'s `done` line is 98, 36
    completions, 9,014 steps (report 021's road); `logs/status.json` at 07:34 UTC still run `0e2f`, up since
    17:49:00, 33 points. Not checked there: the runs themselves, the patches' `git apply`. **No engine change,
    no restart.**
    - **The order of work is not the lever.** From `logs/world/2026-11-22.json` to the deadline: the tree as
      it is 98; with the stranding repaired (`P0s`) 100; the spine to 30 103 (its +3 is the tasks filler), to
      25 98 (the best early: 78 on day 42), to 35 / 40 94 / 92; the crafters first 101 (on crafting levels
      the model prices 6–8 times below what a level cost this fleet from scratch: 350–450 XP a fleet-hour at
      10–19); both 94; every gate 69 alone, 93 with a crafter's road paid once; three fighters 92–93; five
      healing runes in the bank 97; 37,000 algae bought 95. **Consumables free: 121 under any rule**, bronze
      on day 45–46, never silver. Silver is out in every run.
    - **What decides is how the fleet fights.** In `P0s` the consumables' supply is 57% of the season's
      character-hours (about 170,000 potions and foods; 278,000 chicken kills for eggs). The leaders (17
      accounts read, the top at 77 on season day 30, nobody at 105): combat 25 by day 15, 40–42 by day 26;
      the top combat level ranks the points (Spearman 0.96); **21 of 21 fighters at 35+ wear a rune, 16
      carry cooked fish, one a restore potion**; the gear at 40+ is craft level 30, 48% of it with an event
      drop and 46% with tasks-coin crystals in the recipe; one character holds the three gear-crafting
      skills in nine of the top ten; three fighters and two workers is the commonest shape; bosses fall 5–20
      levels below the map's gates. Restore potions are not on sale (0 minor, 0 plain in seven days).
    - **The model itself names the way** (report 022, section 3, and `sec3.json`): the fleet's road to
      combat 40 is 88 days on today's pool at today's potion price, 37 days with the plain pieces of crafters
      at 30+, **4.4 days and no potion with the special pieces at craft 30** — obsidian battleaxe, gold
      shield, gold helm, obsidian armor, conjurer skirt, flying boots, two royal skeleton rings, topaz
      amulet (events: lizard skin and eye, demon horn; tasks coins: magical cure, jasper; the rings plain).
      Levelling the crafters alone buys little; the special materials do. No policy of 022 made that set:
      the planner cannot aim at it today (gear by need is per fighter on ten levels; coins come only from
      the filler; the portal demon has no member yet; a boss is a group).
    - **And what the code cannot do**: at the deadline `P0s` leaves another layer 45, an event 14, a group
      11, `use` 10, a raid 8; with consumables free the fleet has 116 by day 56 and then 45% of its hours
      are the fallback — a group 30, another layer 27, `use` 10 stay open. So: the order ±3, the potion
      economy about 21 and half the hours, the capabilities about 80.
    - **How far 100 is believed**: about 51 rest on what play has shown (29 then, 20 of gathering, crafting
      and tasks, 2 of fights whose potions held); 19 hang on events whose trips drank 2.68 times their plan,
      16 on the island, 14 on monsters never fought.
    - **Told to Alex**: "level first" does not pay; "invest first" is right, and the investment is the set,
      not the levels. Bronze becomes the realistic aim through the gear; silver needs the gear and at least
      37 of the about 67 points behind group bosses, layers and `use`. No promise of silver.
    - **Alex's answers (2026-11-23)**: (1) no first-tier policy is built — neither `S25` nor `S30`; the rule
      stays, "invest first" is done through the gear in 024; (2) nothing is spent on potions or ingredients;
      **the planner may buy healing runes** (10,000 gold each at the rune vendor, up to 50,000) if 024 shows
      they pay once the plan wears them; (3) the order **023 the repairs → 024 the gear road → 025 group
      boss fights**, then `use` and the layers.
    - The report's "To delete": `D:\npm-global\_npx\1d6e82a4126006c4` (a stray npx cache entry outside the
      project); told to Alex.
57. **Task 023, settled in the chat** (2026-11-23, morning; in the task file as "What is settled"). The
    repairs, and what 024 needs to start from.
    - **Read in the chat from the journal of 11-22 and 11-23** (run `0e2f`): the_new_bandit completed at
      21:07:58 UTC on 11-22 (32), its reward — 12 lizard eyes and 12 lizard skins — claimed at 21:19; worker
      at 06:18 on 11-23 (33). **The offerings of 11-23 gave 15 lizard eyes away** (First, Second and Fourth, 5
      each from the bank for the combat offering, 9,250 combat XP in all; Third and Fifth refused for want of
      them) — the event material of the gold tier. Third's `lvl:gearcrafting:25` step of 02:13–04:42 UTC on
      11-23: 8,958 s, 102 spider fights and 103 rests (rest 5,236 s), refused "not a safe win vs Spider", the
      third strike: the level is blocked for all five until 11-24 00:00. Second's bandit camp trip of 20:54
      on 11-22: "≈40 kills in 59 min" for a demand of 8, 12 fights.
    - **Read in the chat from the code** (`src/` at `2db1053`): `events.ts eventMembers` counts a member's
      kills by the spawn's seconds (`:390`), cuts its take to the bank's stock (`:402-405`) and takes the
      uncut kills off the demand (`:407`); `exec.ts:246-254` memoises a fight set on the bank, the level and
      the monster; `queue.ts:694-698` (`fightGear`) wears `desiredForJob`'s set and provisions nothing;
      `queue.ts:1269-1294` (`canObtainOffering`) takes a requirement from the bank whenever it holds it.
    - **One rule for the runner's four faults**: for an owned character, whatever chooses a fight and the
      gate that admits it judge the same set with the same stacks, and a stated count of kills is one the
      take pays for. (a) a drained stack re-solves; (b) a train loop's drop hunt holds what its set names or
      its recipe is not chosen — no brew set for an owned character; (c) an event member's set, kills and
      take come from one stock, its kills capped by its take, the demand reduced by that, under `SLIVER`
      kills no member; (d) no piece booked twice. No second take inside a spawn.
    - **What an offering may give away** (settled in the chat, not Alex's to decide: nothing is spent, a loss
      is stopped): never from the bank a code some recipe uses that is event-only, a boss or raid drop,
      bought with tasks coins or rare by `RARE_ACTIONS`; the planner's reservations too if that is a small
      change. The offerings round proper stays later.
    - **The stranding** is lifted first and alone, without a key, and proven against `runs/P0s.jsonl` (100,
      37 completions, 8,916 steps) before the core is touched again. No other patch of 022 is lifted.
    - **The atlas is regenerated last** (`npm run atlas`, allowed once: the repaired solver has never
      written it) and the reference is pinned once more — the road from the 11-22 file with the share of
      hours that is consumables' supply, and the replay's line against `88 / 121 / 108 / 86 / 81`. That
      road is 024's baseline.
    - **Read-only, for 024**: the potion-free set piece by piece on the day's snapshot — bills, candidates
      and reject reasons, the fleet's whole bill, the events' calendars and members, the bank's special
      materials, where a rune would have to be learned.
    - **Engine change: a restart follows the report's acceptance.** The next chat tells Alex.
    - **024, as it stands in the chat** (to be settled on report 023's section 5): the planner aims at the
      potion-free set as the fleet's investment (one judgement for the fleet, the crafter's road paid once —
      022's `D2` patch is the start), tasks coins earned on purpose for a needed piece, the healing rune as
      a piece bought for gold and worn by the plan, the crafting level's price by what play measured; played
      on 022's harness against the new reference before it is built. Then 025 group boss fights (King Slime
      first: 3 points and the slimeballs of the 26–29 set), `use`, the layers.
58. **Report 023 accepted** (2026-11-23, midday). Checked in the chat: `.git` — `HEAD` on `rework`,
    `refs/heads/rework` and `refs/remotes/origin/rework` both at `7daf5e1` (`023: repairs`), `main` at
    `edaaf23`; `src/state/offerings.ts` (`keptFromOfferings`, `offeringMayTake`) reads as the report says;
    `logs/status.json` at 11:58 UTC and the journal's tail of 11-23. Not checked there: the gate (the chat
    runs no command in the project), acceptance step 5's diff, the runs and the red runs.
    - **The restart was already done.** Run `0yfi`, boot 11:48:03 UTC on 11-23, commit `7daf5e1`; the five
      steps re-attached (First's and Fifth's ended `partial` and went on); the first outlook 361.6 s, **46
      expected by 12-14** (the old process's outlooks: 57 at 06:17 on 021's tree, 51 at 09:23 on the working
      tree with the repairs and the new atlas). `lvl:gearcrafting:25` is still blocked for all five until
      11-24 00:00 UTC: the block outlived the restart.
    - **The reference fell from 100 to 82, in two steps** (from `logs/world/2026-11-22.json`; `P0s` 100, 37
      completions). *The repairs on the old atlas: 94* (35 completions, 7,696 steps): an event member is no
      longer counted for kills its take cannot pay, so the model's events pay later (the_new_bandit 11-25 →
      12-23); those 6 points were never play's (022: the trips of 11-22 planned 289 kills and made 92). *The
      new atlas: 82* (30 completions, 9,138 steps): its fights from level 25 up are 30–60% cheaper (vampire
      120 → 84 s, demon 205 → 111 s, efreet sultan 405 → 160 s), so more consumable needs hold — 7,549 supply
      character-hours against 3,489, of them 1,716 h for a_peaceful_island (open at the deadline: no safe
      win), 584 h for the portal efreet sultan, about 1,230 h for four fighters' roads to combat 50, 203 h for
      closing_the_gate (open: an event). 65% of the season's hours make consumables (`P0s` 57%, the repairs on
      the old atlas 28.5%), 147,800 drunk, combat 46 for all five. The old-atlas road ran out of fitting work
      on day 56 and its fallback gathering completed shining_secrets, adamantite_mastery, palm_paradise and
      master_lumberjack — all four judged "does not fit" — and reached the nether portal and the tasks filler
      (15 points). The two roads are level to day 42 (63 / 63) and part after (day 56: 76 / 79, day 70: 80 /
      88). The atlas stays (the task's rule). **The defect is the needs' rule**: `consumables.ts
      consumableNeeds` judges `G + H1 ≤ NEED_RATIO × H0` per work and never asks whether the work's
      achievement completes by the deadline; the combat roads to 50 are the same question. Neither bronze nor
      silver is crossed on any of the three roads. At the deadline the reference leaves: another layer 45, an
      event 19, a group 14, the filler not reached 11, does not fit 10, `use` 10, a raid 8, gear 7, unhandled 4.
    - **The replay**: `OK (681887 invariant checks, 97 made-up cases; deadline points 92 / 121 / 102 / 84 /
      89)` in 2,855 s alone (021: 88 / 121 / 108 / 86 / 81); the rows were not traced one by one. The gate: 91
      of 91 in 189.7 s (five checks new: `check-event-stock`, `event-take-pays`, `offering-drained-stack`,
      `offering-keeps-lizard-eyes`, `train-hunt-verdict`; a stranding case in `check-planner`).
    - **The runner** (as decision 57 settled, each red on `7524933` and green now): one memo per character
      and job (`exec.ts fightSetFor`), re-solved when a named stack is gone; a train loop's hunt and
      `canBeat` read that one verdict, no brew set for an owned character, the hunt priced at the verdict's
      seconds a kill (Third's 102 skeleton fights cost 79 s each against `FIGHT_SEC` 40); an event member's
      set, kills and take from one stock (`events.ts stockWorld`), kills = min(time, what the take pays),
      under `SLIVER` no member; a member on its trip is booked with its set and take. The task's fight, not
      named by 57, broke the rule the same way and is repaired the same way. **Nothing is brewed, cooked or
      gathered inside an owned character's fight any more** — an offering or a task fight that cannot win on
      what the bank may give ends at once. Two scenarios of 014 and 017 were restated to the new count.
      Third's night of 11-23, read: the skeleton hunt was a long win, not a fault (7 bones in 102 fights, 11%
      luck; half the HP lost a fight, so a rest of 51 s after each); the refusal at the spider was the brew
      set (minor potion and antidote nobody held); all three strikes were that set.
    - **The offering's rule**: `offerings.ts keptFromOfferings` — 50 codes today (15 event-only, 2 event and
      boss, 3 boss or raid, 4 tasks coins, 26 rare only, among them gear another recipe takes: the skeleton
      pieces, the gem amulets, the dreadful staff and amulet); the offering also reads the bank less the
      running steps' reservations. It would have kept exactly the 15 lizard eyes of 11-23.
    - **Section 5: the potion-free set is out of reach as 022 drew it.** Of the nine 30–40 pieces four have
      a finite bill (obsidian armor 79.6 h, of it the full moon's calendar 42.6; gold platelegs; lizard
      boots; topaz amulet); five wait for the owlbear (hair, claw: gold helm, conjurer skirt, flying and gold
      boots, the rings) and the cyclops (eye: the battleaxe, the piggy helmet) — every fighter wins them,
      none safely, no safe win within ten levels — and for the portal demon (horn: gold shield, gold helm),
      which nobody can ever join. Obsidian is the dearest material: 95 bars for the set = 380 pieces at 1 in
      50 from the imp = 553 fleet-hours. The crafters to 30: 124.7 h by the model, **819–893 h by play's
      measure** (weapon 20→30, gear 23→30, jewelry 21→30). Of the six 26–29 pieces four are makeable once the
      crafters reach 25 (skull wand, piggy pants, emerald amulet from the bank; snakeskin armor with the full
      moon's capes: 3 in the bank, 17 for five); the slime shield needs King Slime (a group), the piggy helmet
      the cyclops eye. **Gear by need never looks above a fighter's own level** (`gear.ts:90 canEquip`), so
      only Second (26) is offered any of it; H0 is ∞ for all five (no safe XP monster from 30 on today's
      pool), so every finite set passes the ratio. Tasks coins are no bottleneck (432 in the bank; both sets
      ask 256 for jasper). The healing rune: the solve wears it when the pool has it, a step's `wear` drops
      the slot (`decide.ts:161-162`); `runecheck` today: no verdict changes, a fight drinks about a quarter
      to a third less (rat 12 → 9, 10 → 7).
    - **Wrong or stale in the report** (read in the chat): the Summary says five of the six 26–29 pieces are
      makeable — its own table gives four; the per-piece bills count the 19 lizard eyes of the 00:00 snapshot,
      the bank has held 4 since 00:15, so five gold platelegs are 11 eyes short (bandit camp), not 4.9 h; the
      Summary's supply hours (7,549 / 3,489) and the table's consumables' supply (7,319 / 3,215) are two
      counts and the report does not say how they differ.
    - **Not fixed, from the report's notes**: `stock.ts reserved` counts a running step's whole `withdraw`
      after its reset took it, so the runner's `freeQty` sees the bank short while a fight step runs (11-23
      00:00: an offering fight saw 13 of 109 minor potions) — conservative, and it will end offerings sooner;
      an open parent's bill is no reservation, so an offering may still take a bill's plain material; a train
      loop's `sourceOne` withdraws materials whatever is reserved; `xp.ts unitActions` is copied into
      `offerings.ts`; `FIGHT_SEC` 40 s still prices a drop fight in `xp.ts fieldSec`; a member's cap follows
      the forecast, which drank 2.68 times too little at the bandit camp; `train-hunt-verdict` proves the
      runner, not that the planner writes such an item; an on-trip member's pending reset is read from the
      queue item id ending `:0`.
    - **To read after 00:05 UTC on 11-24** (acceptance step 7; the block on `lvl:gearcrafting:25` lifts at
      00:00, so the same night shows the train hunt): no offering's `int-end` withdraws a code of the list;
      how many combat offerings complete now that nothing is brewed inside them; the `lvl:` step's hunt
      fights in its verdict's set or picks another recipe; an `event` record's member line with "(its stacks
      buy N; the spawn's time M)".
    - **The chat's proposal for 024, put to Alex, not answered yet**: (1) first the needs that pay — a
      consumable need and a combat road are held only for a work whose achievement completes by the deadline
      in the model, and "does not fit" is looked at where the fallback completed four such achievements;
      measured on 022's harness against 82 and against the old-atlas road's 94; (2) the gear road in its
      reachable half — one judgement for the fleet that looks above a fighter's level, the crafters to 25 and
      the four makeable 26–29 pieces first, then at craft 30 obsidian armor, gold platelegs, lizard boots,
      topaz amulet, the crafting level priced as play measured, the rune worn by the plan and bought if the
      harness says it pays; (3) the owlbear, the cyclops and the portal demon are judged again in that set
      before anything is aimed at the other five pieces; (4) 025 stays group boss fights, King Slime first.
    - **Alex's answer, the same hour: something is off at the root** — the leader has 81 points and fighters
      near 50, the accounts behind it are not far, and this fleet's model ends at 82 for the whole season. He
      asks to read the top ten (then the top fifty): what they do, their levels, their balance, what they
      wear, and where this fleet's numbers stand apart. **The chat's reply** (not answered yet): half of it is
      report 022's section "What the leaders did" (17 accounts on 11-22), and the chat read it too narrowly —
      it took the leaders' set at 40+ as the aim and the model as sound. What that read does not explain: the
      leaders' fighters at 30–34 wore craft-20/25 gear much like this fleet's (battlestaff, iron shield, magic
      wizard hat, steel and snakeskin pieces) plus a rune and cooked fish, and went 25 → 40 in eleven days;
      this fleet's model says such a character pays 7–24 potions a kill or has no safe win. So either the
      fight forecast and the safe-win rule are too dark (the Character tab's "200 fights, 44 mispredicted";
      bosses fall 5–20 levels below the map's gates) or the leaders do something the read did not show.
      **Proposed instead of the needs' rule as 024: a read-only comparison** — (a) a wider public read, the
      top fifty and the twenty around this account, twice a day apart (levels and XP, worn sets, positions,
      achievements with progress): XP a day by level and gear, what fighters at 25–39 wear and where they
      stand; (b) the leaders' characters, with their worn sets, through this fleet's simulator and solve: what
      it says they can kill and at what XP an hour, against what they gained; (c) this fleet's own fights:
      forecast against outcome from the raw log. The needs' rule and the gear road wait for its answer.
59. **Task 024, the leaders' base** (Alex, 2026-11-23, early afternoon; in the task file as "What is
    settled"). Alex's decision: **the first 25 accounts of the leaderboard by achievement points, each with
    its whole fleet, read once; every answer kept on disk so that the statistics can be rebuilt without
    asking the game again; 150 requests in all.** Written by the chat around it:
    - one request an account returns the whole fleet (022's read: full character objects with stats, slots,
      inventory, position, task, cooldown), so the budget also holds the achievements with their progress,
      open ones too, and this account read the same way: 1 + 26 × (1 + 3) = 105 expected;
    - the snapshot, the request log, the base (`characters.jsonl`, `accounts.jsonl`, `achievements.jsonl`),
      the tools and the tables live under `docs/strategy/024/` and are committed; 022's snapshot of 19:24 UTC
      on 11-22 enters the base as an earlier snapshot, so the 17 accounts read then have a pace (XP and
      levels gained) without a second read; the fetch tool can read again on another day (a light read is 27
      requests) — the chat asks for it if the report says a second read would show more;
    - the statistics: the fleets' shapes, levels, **what is worn by combat band (25–29 and 30–34 above
      all)**, sustain, where every active character stands (the monster and the level gap), the pace against
      this fleet's model, the achievements N of 25 have and this account has not, and one page of where this
      account is outside the middle half;
    - **the leaders' characters through this fleet's model**, no request: the API's stats against this
      fleet's own arithmetic for the same worn set; the simulator and the safe-win rule on each character
      against the monster it stands on; this fleet's XP pick for it against what it does; First to Fifth
      against the monsters fighters of their band farm, with and without a rune;
    - the verdict asked: is the forecast and the safe-win rule too dark, or do the leaders do something else
      — and the five largest distances at this fleet's own stage, with the code that makes each;
    - **nothing in `src/` changes, no restart**; the needs' rule (decision 58) and the gear road wait for
      this report. The comparison of this fleet's own fights, forecast against outcome, is not in 024.
60. **Report 024 accepted** (2026-11-23, afternoon). Checked in the chat: `.git` — `HEAD` on `rework`,
    `refs/heads/rework` and `refs/remotes/origin/rework` both at `0f94809` (`024: leaders`, on top of `7ae7d3c`
    Rework notes, by `.git/logs/HEAD`), `main` at `edaaf23`; `logs/status.json` at 12:58 UTC: run `0yfi`,
    `7daf5e1`, 33 points, bank 106 codes of 130 slots, gold 146,798, all five on gathering steps, the outlook
    of 11:50 UTC 46. Not checked there: the gate, the tools' rebuild by hash, the request log (the chat read
    the report and `tasks/`). **No engine change, no restart.**
    - **The read**: 53 public requests of the 150 (one achievements page an account, not three), 26 accounts
      (the first 25 and `alverus`, 38th with 33), 1.27 MB under `docs/strategy/024/snapshot/2026-11-23T1222Z/`;
      the base holds 022's read of 11-22 as an earlier snapshot (12 accounts in both, 17.0 h apart). The
      public achievements read carries the progress of open achievements.
    - **The verdict: the forecast is not too dark, the safe rule is.** The simulator expects a win in 59 of
      the leaders' 60 solo fights and its stats agree with the API's on every stat but initiative; `safeWin`
      (`reach.ts:475`, the pessimistic pass of `bis.ts:330`) refuses 18 of the 60 and **16 of the 27 that give
      XP**, fights that win 98.4% of 2,000 rolled fights (median; minimum 52.8%), 99.9% with the API's
      initiative (minimum 90.0%). On this fleet's own pool there is no safe XP monster from combat 33; "a win
      is enough" with a healing rune and no potion gives rat or vampire at 11–25 h a level through 35.
    - **Initiative**: the API's is the worn items' + 100 on 40 of 40 fight sets; the model starts at 0
      (`stats.ts:49-65`, `:74-76`, `:109`), so its monster strikes first in 31 of 65 fights, wrongly in 27.
    - **Sustain**: 36 of 40 leaders' fight sets wear a rune (healing 25, burn 8), 27 carry cooked food (median
      37 units), 2 a restore potion; this fleet none of the three. The planner's best set of the bank drinks
      1–3 potions a fight against every monster the leaders' fighters of 20–34 stood on, and the same solve
      with every potion taken out is safe too (30 of 30): a stocked potion costs nothing
      (`consumables.ts:126`). Second at 26: rat at 5.7 h a level with 12 potions a kill, skeleton at 9.6 h
      with none. A healing rune changes no verdict at 23–26 (60–70 HP at the end of a pig or wolf fight); it
      pays from 30, together with a looser rule.
    - **Gear**: to 29 the leaders' fight sets are craft 20 like this fleet's (68 of 73 crafted pieces) plus
      King Slime's pieces (22 of 90) and the ring of the adept; at 30–34 the weapon is craft 30 with event or
      coin materials (elderwood staff, greater dreadful staff, obsidian battleaxe) over craft-20 armor; from
      35 the median piece is craft 30. Their best crafters' medians 32 / 35 / 32, this fleet's 20 / 23 / 21,
      last of 26; one character holds the three gear crafts in 19 of 25, three here. With the leaders' 30–35
      sets this fleet's planner prices a level at 6.7–12.8 h and no potion.
    - **The fleets' shapes** (Alex's question of decision 58): no one shape. By the tile and the weapon at
      the read: five fighters 1 account, four 1, three 4, two 5, one 8, none 6; `Pischke` has 61 points with
      one fighter at 42 and four characters at combat 1; six accounts keep all five within 3 levels, as this
      fleet does. What sets this fleet apart is not the shape: top combat 26 against quartiles 39 / 41 / 44.5
      (72 of the leaders' 125 characters at 35+), all five gathering at the read, 0–0.24 levels of fight XP
      each in 17 h. The leaders are not fast either — a median of 30 h a level at 40–44 (the fastest 11.3,
      `uaprsf`'s two at 6.0 on a boss in a group) — they fight all the time, never a monster at or above
      their level (the gap 5–14), and 15 of the 39 on a monster work a tasks-master task for that monster
      (the coins behind 98 of 234 pieces at 40–44).
    - **The achievements**: ten that more than half of the 25 have and this account has not, 16 points; the
      outlook of 11:56 UTC expects eight of them by 12-14. Not `slimed_to_none` (24 of 25; King Slime, a
      group) and not `turning_treasures_to_gold` (23 of 25; sell 5 Golden Eggs and 5 Golden Shrimps, this
      account at 4 and 5). **Said too strongly to Alex in the chat**: "the planner does not see it" — the
      report's "not read" only means the outlook's record does not name it among the expected completions;
      why is read by 025.
    - **Not measured**: a loss (one read shows one character at (0, 0) with low HP); the win rates are this
      fleet's simulator with crits rolled, not play. Decision 28's "44 of 159 predicted wins lost" (skeleton,
      11-18) says an expected win is not a high chance of winning: nobody has held the rolled rate against
      play. The offering's quarter of a level taken off the pace is a guess.
    - **The report's five distances**, most costly first: sustain; gear from 30; the safe rule; time on
      combat and tasks; initiative. Its "Decisions for Alex": none.
    - **Not fixed, from the report's notes**: the comment at `stats.ts:74-76` ("initiative isn't reported");
      022's tools README on where its request log lay.
61. **Task 025, the fight round, settled in the chat** (2026-11-23, afternoon; in the task file as "What is
    settled"). Put to Alex: a floor of 95% or 98% rolled wins; a second leaders' read; the task's shape
    (initiative, a win-rate rule with the loss priced, the potion's true price, rune and food; then 026 the
    gear road, 027 group bosses). **Alex's answers**: (1) *the fleet has to level; small failures are no
    reason to stop; he would go into fights at 75–80%; rare materials have to come from somewhere; risk is
    part of the game — don't over-insure*; (2) he starts 025 at once; *the leaders' read goes on a schedule,
    once a day, and the trends are looked at in a week*; (3) write it with what he said before (nothing
    spent on potions or ingredients; healing runes up to 50,000 gold; no first-tier policy; nothing queued
    by hand). Settled by the chat around it:
    - **The verdict is a win rate**: p over seeded rolled fights of the final set; admitted at p ≥ 0.75
      (`config.risk.minWin`; a knob if it is a few lines); **the price chooses** — expected seconds a win,
      a lost attempt costing the way back from where the character wakes (fares included) and the recovery
      from the HP it wakes with; what a loss is in play is read from the logs first. The pessimistic pass
      decides nothing. One verdict on every path (decisions 57, 58), the gear's drop sources included — so
      the owlbear and the cyclops of report 023's section 5 get a price instead of "none safely".
    - **A loss is an outcome**: the step goes on; a `loss` record; a fight step's end carries fights, wins,
      losses, forecast and measured. **The brake is play against the forecast** (at least three losses and a
      binomial tail below 5% at the forecast's p): the step ends, the monster is blocked for that character
      until set or level change or 24 h. The old three strikes are restated to it.
    - **The forecast against play** is read before the floor is trusted; a band of 30 fights that wins more
      than ten points under its forecast goes first in the Summary.
    - **A potion costs its chain's seconds, stocked or not** (decision 32's "stock is free" ends for restore
      and boost potions); the stock stays in the bank for the fights where a potion turns a verdict.
    - **The rune** is part of a step's `wear` and survives a reset; the planner buys healing runes inside
      Alex's 50,000 where a character's fight work gets 5% cheaper or crosses the floor. **Food** becomes a
      consumable a need can ask for, from the fleet's own fish.
    - **Measured on 022's harness**, a row a change, from the 11-22 World (82) and the newest: points, the
      five combat levels by day, the consumables' share, runes, expected losses; floors 0.6 / 0.75 / 0.9 /
      0.98. **If the top combat level on day 14 is below 30 the Summary says so first** — 026 is decided on
      that line. The atlas once, last; the speed is part of the gate (the outlook under ten minutes).
    - **The leaders daily, by the service**: 12:22 UTC, the day's first 25 and this account, 53 public
      requests without the token, 1.3 s apart, a cap of 60 a day, under `logs/leaders/<stamp>/`; 024's tools
      read both places and print a new table of the days; the committed base of 024 stays byte for byte. The
      task itself makes no request. The chat runs the tables on about 11-30.
    - `turning_treasures_to_gold`: read, repaired if it is a small fault, nothing bought.
    - **Not in 025**: the gear road (a look above a fighter's level, a fleet set, one crafter, coins on
      purpose, a task for the farmed monster) — 026; group fights and King Slime — 027; the needs' rule
      (decision 58), measured only; any new term in the score. The restart follows the report's acceptance.
62. **The fleet's shape goes on the model, as the first part of 026** (Alex, 2026-11-23, while 025 ran).
    Alex's question: *should this fleet do as the leaders do — one character for the skills, one levelled by
    fighting, the others he does not know where?* The chat's answer, which he took ("yes, let's"):
    - **Not one fighter.** `Pischke` holds fifth place with one (61 points), but the four accounts above it
      keep three or more strong characters; a boss is a group (the leaders stand on one in threes; 24 of 25
      have King Slime), kill objectives count for the account, events need members.
    - **Not five either**: five sets at craft 30, five runes, five roads (report 023: obsidian for five sets
      553 fleet-hours). **The chat's aim is three fighters and two workers** — the workers as supply (fish and
      cooking for the fighters' food and the fishing achievements, ore, wood, alchemy).
    - **The loss that is certain is in the gathering lanes**: a skill is levelled per character and this
      fleet holds mining 33 / 22 / 24 / 35 / 35, woodcutting 23 / 32 / 18 / 24 / 18, fishing 20 / 20 / 19 /
      18 / 23 (`logs/status.json`, 12:58 UTC on 11-23; `docs/rework.md`'s parked note: three role holders
      take one gated level for one parent's points). The leader's fleet is one miner, one woodcutter, one
      fisher. One owner a gathering skill; the others add units only where their level already reaches.
    - **One character for the three gear crafts** (19 of 25) is not taken on trust: a craft is levelled per
      skill, three crafters craft side by side; it may only be the leaders' scripts. Measured.
    - Report 022's three-fighters policy read 92–93 against 100 — on the old fight prices and with no boss
      in the model; it is not the answer any more.
    - **Settled: 026 starts with the experiment**, on 022's harness and 025's tree: five even (today's
      rule), three fighters and two workers, one fighter and four workers, each with and without one owner
      a gathering skill, and the three gear crafts on one character against three — points and the five
      combat and skill levels by day, the gear's bill for the fighters, who the fighters should be (the five
      stand within three levels today, so the choice costs nothing yet). The shape that wins is then built
      with the gear road. If 025's report says the fleet does not level (top combat below 30 on day 14),
      that question and this one are one.
63. **Roles, and the leaders every four hours** (Alex, 2026-11-23, late afternoon, while 025 ran; he had
    looked at the fleet). **Alex's direction — his to give, it is what the game is played for, and it ends
    decision 56's "no first-tier policy" for the fighters**: *the fleet has to be rebuilt right now. First,
    Fifth and probably Second go to levelling combat for good and take risks on hard monsters for the rare
    materials; Third and Fourth level the crafts (look at how the others balance it). The raw read every
    four hours instead of daily — more to analyse later. We are not far from the 25th place and can catch up
    fairly fast.* What the chat read and answered:
    - **The crafts among the 25** (`docs/strategy/024/tables/2b-levels.md`, b4): one character holds the
      three in 19, three characters in 6, never two; in 10 of the 25 the gearcrafter wears a fight set and
      is often the top fighter (`uaprsf` 50, `hunter2` 50, `Elemental` 43, `Turbofish` 42). The accounts at
      ranks 19–25 stand at about 30 / 30 / 30 (27–35, 29–35, 26–37); this fleet 20 / 23 / 21. Thirty in each
      is the entry. Their fighters cook for themselves (cooking 39–50 on most fight sets).
    - **This fleet's own split is already there**: Second holds woodcutting 32 and weaponcrafting 20, Third
      alchemy 34 and gearcrafting 23, Fourth mining 35 and jewelrycrafting 21 — one lane and one craft each;
      First and Fifth hold no craft (2–3 in each), only a third and a fourth copy of mining (33, 35) and the
      cooking 31 and fishing 23 a fighter's food needs. So **the chat's proposal, put to Alex, not answered
      yet**: First and Fifth fight from the first hour; Second keeps wood and the weapons until
      weaponcrafting is 30 (the weapon is the first craft-30 piece the leaders wear, at 30–34) and is the
      third fighter from then on and whenever a boss asks for three; no craft is moved to another character
      (a move pays levels 2 → 20 again). The crafts in the order weapon, gear, jewelry. The crafters to 30
      are the long pole: 819–893 fleet-hours by play's measure (report 023), about twelve days of three
      workers.
    - **"Right now" is 025's restart**: on the running code the fights a fighter would take are refused or
      priced in potions; nothing is queued by hand (decision 47's clean-up took the editor out, and Alex's
      rule stands). 025's prices move the planner toward combat by themselves; the roles are **026, written
      on 025's report, small and first**: a role for each character in the config (fighter: its standing
      work is the best fight by expected XP an hour, kill objectives, risky drops for the gear; worker: its
      lane and its craft), the offerings and events as today; the model's part of decision 62 shrinks to
      the details (Second now or at weaponcrafting 30, who fishes and cooks, one owner a gathering skill).
      **The gear road becomes 027, group bosses 028.**
    - **How far the 25th place is**: 8 points (41) today, 13 to rank 19 (46). Of the twelve accounts with a
      pace, five gained nothing in 17 h and this account gained 4; the top four gain 6–11 a day. Behind the
      points `jowrjowr` (25th) has five characters at combat 31, crafts 30 / 30 / 26, cooking 42 — this fleet
      24, 20 / 23 / 21, 31. The outlook on 023's code expects 46 by 12-14. Reachable in weeks, not days; the
      aim stays bronze (105) and silver (158), not the 25th place.
    - **The read every four hours**: the characters of the 26 every four hours (27 requests: positions,
      XP, sets — what the pace and the losses are read from), the achievements once a day with the 12:22
      read (they carry `completed_at`, a finer read adds only open progress): 6 × 27 + 26 = 188 requests a
      day, cap 220. It is settled point 8 of 025 with another period; **the task file was not touched while
      the task runs** — Alex either tells the running session (the sentence is in the chat) or it is the
      first line of 026.
64. **Second as the chat proposed; the four-hourly read is the player and its characters, neighbours
    included; a reference to hold the fleet against** (Alex, 2026-11-23, evening, 025 still running).
    - **Alex: "your variant, this is what to concentrate on."** First and Fifth fight from the first hour;
      Second keeps woodcutting and the weapons until weaponcrafting 30 and is the third fighter from then on
      (and when a boss asks for three); Third alchemy and gearcrafting, Fourth mining and jewelrycrafting;
      no craft changes hands. Decision 63's open point is closed.
    - **Alex: every four hours a snapshot of the player and the statistics of its characters — it shows
      what they do; maybe find someone close to this fleet and repeat what they do.** The chat changed its
      own proposal of decision 63: **the achievements are read every four hours too** — the counters of the
      open ones (kills by monster, units gathered and crafted) are what says what a fleet did between two
      reads; a position is one instant. And the accounts close to this one are not in the first 25, so the
      read is: the leaderboard page (100 accounts with points and gold, one request), then characters and
      achievements of the first 25, of this account and of **every account from the 26th place down to five
      places below this account** (18 today, never fewer than through the 30th place): about 89 requests a
      read, about 530 a day, cap 600. Into 025 if Alex tells the running session (the sentence is in the
      chat), else the first line of 026.
    - **Read in the chat from what is on disk** (the two leaderboard pages of 11-22 19:24 and 11-23 12:22
      UTC; `docs/strategy/024/base/achievements.jsonl`, the 11-23 read, ordered by `completed_at`):
      - *The neighbours are slow.* Ranks 15–47 gained 0–3 points in the 17 h, most of them 0; only
        `LewisHeidrick` (47, +5), `sqidking` (33, +4) and this account (+4) more. Twelve accounts stand
        between this one and the 25th place (41). Repeating an average neighbour repeats its standstill.
      - *What the 25 did from where this account stands.* Every one of them went **from 33 points to 41 in
        a median of 3.7 days** (0.9–7.4) and the fourteen that have 50 **from 33 to 50 in a median of 6.5
        days** (4.3–11.9); they stood at 33 between 11-10 and 11-20. This fleet's outlook on 023's code:
        46 by 12-14. **That is the yardstick for 025 and 026: 41 within four days of the restart, 50 within
        a week.**
      - *What they completed next* (the first ten after 33 that this account lacks; accounts of 25):
        expert_lumberjack 17, expert_fisherman 15, cabinet_maker 14, arachnophobia_conquered 14 (2 points),
        the_reaper 13 (3), lich_please 11 (2), intermediate_alchemist 10, cultist_purifier 10 (4),
        ecologist 9, professional_fisherman 9, diamond_in_the_sky 7 (3), turning_treasures_to_gold 7 (2),
        cult_destroyer 6 (2), life_lover 6 (4). The gathering half is what the planner works on today; the
        fighting half is what it does not reach (the spider is where "not a safe win" blocked a level on
        11-23). `slimed_to_none` is not in the list because they had it before 33.
      - *A reference*: `LewisHeidrick` is the fleet this one is becoming — a fighter at 41, a miner, a
        woodcutter and a fisher at combat 23–24 (skills 45 / 43 / 47), a crafter at 30 (crafts 30 / 35 /
        27), 47 points, the fastest of the middle. `sqidking` stands at this account's points and pace and
        has not been read. Chosen after some days of the four-hourly reads, two or three of them.
    - **How a reference is used**: as a yardstick and a check on the planner (the ladder of monsters by
      level and set, the order of crafts and achievements, the pace), not as a script — a fleet is seen
      every four hours, not action by action, and its skills and bank are its own. Where the planner's
      choice parts from what the fastest fleet of the same stage did, 026 and the tasks after it say why.
65. **Report 025 accepted** (2026-11-24, morning). Checked in the chat: `HEAD` = `origin/rework` = `a394ae1`;
    the gate as the report says (100 of 100; the replay `95 / 123 / 100 / 81 / 85`). What it found: the
    player's initiative was 100 short (alone 82 → 97 from the World of 11-22); under the safe rule the fleet
    never levels from the World of 11-23 (65 points, combat 23–26 to the deadline) — with the floor 0.75 it
    reads 92, top combat 39 on day 14 and 45 on day 28; a loss is (0, 0) with 1 HP and nothing else (30 of
    30); the forecast holds (no band of 30 fights more than ten points under); five healing runes on day 1
    (50,000 gold); no food pays before cooked salmon. **The rows differ by less than the road's own spread
    (86–100): the model is not used to choose between fine variants any more.** Alex before this chat
    (11-23, evening, in the Opus chat): the design had grown too complicated — simpler and more direct
    from here; the leaders' read every two hours as its own small task (026, board watch).
    Alex's answers ("agreed with everything"): (1) the outlook stays at 21 days, about twenty minutes —
    nothing waits for it; (2) the floor stays 0.75, it is a knob on the Roadmap, looked at again on the
    `loss` records in three or four days; (3) the golden egg rides along in the next task; (4) the
    service's daily leaders' read is switched off (`LEADERS=off` in `.env`, Alex) — the board watch covers
    it; (5) the roles are the next task, short. **Alex restarted the service: run `13i6`, 07:39:15 UTC,
    `a394ae1`.**
66. **Task 027, the roles** (2026-11-24, `tasks/027-roles.md`; decisions 63, 64 built as they stand).
    First and Fifth fighters with no lanes; Second worker (woodcutting, weaponcrafting), fighter from
    weaponcrafting 30; Third worker (alchemy, gearcrafting, **fishing and cooking** — the chat's call for
    decision 64's open point: one owner a gathering skill, and the fighters do not fish); Fourth worker
    (mining, jewelrycrafting, woodcutting once Second fights). A fighter takes fight work only (kill
    objectives, `src:` kills, its XP pick). A worker: a fighter's need first, then an objective that
    completes within 6 hours (cheap points — the yardstick), then its craft to 30, then the rest inside
    its lanes; no combat level, no kill objective. Each fighter its own set (`openOf`'s shortcut
    repaired). Riding along: the restore potions in the simulator (two in slot order, a stack that runs
    out), the golden egg's source. The model once, for the result: the role road against `a394ae1` from
    the newest World; more than 10 points below at the deadline stops the task for Alex. The report at
    most about 300 lines. The gear road stays next (028), group bosses after it (029).
67. **Report 026 accepted** (2026-11-24, late morning). Checked in the chat: `HEAD` = `origin/rework` =
    `555fd2b`; `scripts/board/watch.mjs` read (no token, no `.env`, nothing of `src/`; 1.3 s a request, a cap
    of 150, a 429 or 5xx ends the read); `logs/board/reads.jsonl` holds the two proof reads (09:17 and 09:21
    UTC: 105 requests, 136 s, 2.46 MB raw, 0.49 MB gzipped, every answer 200) and the skip between them. The
    ladder: 448 accounts, `alverus` 32nd with 37 points. The scheduled task `ArtifactsMMO board watch` runs
    `wscript` → `run.vbs` → node, hidden, every even UTC hour, only while Alex is logged on; a missed start
    is caught up once and the 90-minute guard keeps reads from doubling. About 0.8 GB for 100 days. To
    remember: after a node upgrade into a new folder `scripts/board/register.ps1` is run again (the path is
    fixed at registration; Last Result 65 says so); `run.vbs` is VBScript, which Windows 11 is retiring —
    the README names the replacement. Nothing analyses the reads yet: the first look at the trends is on
    about 11-30 (decision 61), with a small offline reader written then. `LEADERS=off` (decision 65) was
    not checked — the chat does not read `.env`; the service's daily read at 12:22 UTC is harmless beside
    the watch (both far under the data bucket), so it goes in with the restart after 027.
68. **Report 027 read; 027b** (2026-11-24, midday, `tasks/027b-roles-weapons.md`). 027 stopped by its own
    rule: 84 at the deadline against 96, nothing committed, the gate green on the working tree (101 of
    101). The cause is the chat's task text, not the build: "no craft changes hands" and "a fighter takes
    no craft step" together mean nobody forges after Second's switch (day 3 of the model) — three fighters
    on level-20 staves, walls at combat 39 and 41, 3,521 hours of gather fallback, five achievements (14
    points) never done. Two cautions on the numbers: `a394ae1`'s 96 was played with the old simulator (the
    restore potions' repair makes fights harder, so part of the 12 may be the potions), and the model's
    crafts reach 30 on day 3 where report 023 measured about twelve days. **Alex**: weapons are made as
    they are needed — otherwise the fleet sticks on weak monsters and loses levelling time; and the change
    is committed even if the road stays below — the wall is at about 40, three or four weeks away, so the
    fleet concentrates on levelling the characters, not on achievements. So 027b: a fighter that holds a
    gear craft forges by need (the piece, the level it asks, the recycle), before its fights; a fighter
    with no admitted fight works by today's rule instead of the fallback; three roads in one table (`a394ae1`,
    the final tree with roles off, with roles on), combat levels read first; no stop condition; commit
    `027: roles` and push. Riding along, on Alex's question about the board's logs: only the two proof reads
    existed (one moment, no trend), so the task builds the offline reader now (`docs/strategy/board/tools/read.mjs`,
    brought forward from 11-30) and writes the first reading on 50 accounts — fleet shapes, who holds the
    gear crafts, weapon against combat level, the neighbours — and what each character gained between two
    reads if two scheduled ones exist by then. Read from the journal in report 027: since the restart five
    runes bought (50,000 gold), 36 → 37 points, First lost 2 of 13 to the spider at p 0.958; First's
    `mat:cheese` step stalled and was blocked at 09:33 UTC — not looked into yet.
69. **Report 027b accepted; the steel tools, 027c** (2026-11-24, afternoon; written down in the evening from the
    Tasks table). Alex accepted 027b as it stands ("everything stays": its four decisions as built) and restarted
    the service on it (run `q0c4`, 13:31:47 UTC, `00151c3`). **Alex**: why does the fleet still have no steel tools
    (rod, axe, pickaxe) — they are to be made, one of each; tasks coins are no limit, they are earned by doing
    tasks, and the handling of tasks and coins is to be worked on — as its own task after the tools (027d). 027c
    written: the tool's rule, and read-only where the fallback hours of 027b's roads come from.
70. **Report 027c accepted; 027d** (2026-11-24, evening, `tasks/027d-tasks-coins.md`). Checked in the chat: `HEAD` =
    `origin/rework` = `9375a24` (`027c: tools`), before it `9ce4d9f` (`Rework notes`). **Alex restarted the service
    on its code**: run `3bd9`, boot 16:41:53 UTC on 11-24, all five steps re-attached, 37 points. What the report
    says: work (c) is a tool that pays for itself over the lane's whole work, one need a lane; two rules Alex gave
    in Claude Code while it ran — a tool is a need of the weaponcrafter whatever its role, the candidate being the
    lowest-level tool that improves and pays; a worker hunts its own lane's tool's kill materials where admitted.
    On the road (11-24's World, roles on): the Steel Pickaxe and the Steel Axe on day 0.04 for 48 coins; points 45
    / 50 / 56 / 91 (027b: 43 / 46 / 56 / 93), the fighters 50 / 48 / 50 at the deadline (46 / 46 / 50), the gather
    fallback 526 h (1,723); nine achievements 9 to 32 days earlier and two done that were never done
    (master_alchemist, magic_lumberjack). Open from it:
    - **the Steel Fishing Rod is never made** — the need holds from fishing 20 (93.5 h saved, 0.6 h to make), but
      its score is the lane's bundle over 600 h, so its Ogre Skins rank last. **Alex agreed**: a tool is ranked by
      its own payback (`points × (H0 − H1) ÷ H0 ÷ G`), riding in 027d;
    - **gold**: master_miner, adamantite_mastery and shining_secrets are lost at the deadline for 1,054 gold of
      fare (bank 20,947 against 141,700 on `a394ae1` and 348,907 with roles off); the report does not say where the
      gold went — the chat's guess is bank expansions (the next costs 56,000);
    - **the fallback** (part C): two defects, both already in `a394ae1`, both biting from combat 45 — a need whose
      road walls scores NaN (0 × ∞, `gear.ts:247`, `consumables.ts:355`) and is dropped without a word; a set that
      names a potion the bank holds a sliver of refuses the whole kill step (`decide.ts:262`) while no need asks
      for that potion. Which of 027's riding changes moves the roles-off road is not isolated.
    Read from `logs/status.json` at 16:34 UTC, not looked into: Second gathers algae for 830 Minor Health Potions
    and Third cooks 412 trout for one achievement (the_reaper, Death Knight, +3 points, a chain of about 76 h) at
    combat 24–26; Fifth rests at 102 of 685 HP because the trout is held for it; Fourth's one level of
    jewelrycrafting has run 18 h against 4.6 h planned. **Alex agreed to the order**: 027d (tasks and coins, with
    the rod), then 027e (the repairs: the sliver, the NaN, gold kept for fares before an expansion; read-only:
    the_reaper's potions). 027d as written: a fighter always holds a monsters task (a visit to the master at the
    head of a kill step); the task's monster joins the pick's `bonus`; coins a need lacks are a supply leaf a
    fighter works on its held task; a cancel only where a task is worked on purpose (not admitted, or longer than
    a fresh draw's mean plus a coin's hours — a cancel costs a coin and a task pays 3–5, so tasks are not chased);
    the forward model plays it without dice. Not built: a coin's worth as a credit in the pick — at `codeSec`'s
    price nearly every draw would pay and the fighters would do tasks instead of levelling.
71. **Level first; 027e** (Alex, 2026-11-24, late evening, `tasks/027e-level-first.md`). **Alex**: the levels look
    fundamentally wrong — in the season's fourth week the game has characters at 50, and this fleet's road ends at
    46 at the deadline. The chat's reading, three causes: (1) the planner ranks by points an hour and a fighter
    takes its XP pick only when nothing ranks — in play First and Fifth, combat 24–25, fight the level-20 Spider
    for +2 points and rest between fights, and two workers supply the_reaper; the roles changed who fights, not
    what for; (2) the 46 (027b) and the nine weeks from 45 to 50 (027c) are the wall of report 027c's part C, not a
    pace; (3) for three and a half weeks nobody levelled combat (the roles are live since 13:31 UTC on 11-24). On
    the board at noon: places 6–11 at combat 42–45, the neighbours at 30–42, this fleet at 24–26. **Decision 56
    is withdrawn** (no first-tier policy, after 022's −8 to +3 points): the model prices a level only through the
    points today's code can reach, and about 80 points wait for what it cannot do, so a level above about 40 was
    worth almost nothing in it — Alex's proposal of 11-22 (level first, then the achievements faster) was right.
    **Alex agreed**: a fighter's level is a goal in itself even if points come slower in the coming weeks; the
    workers do not level combat — they level the crafts that make weapons and armour. 027e as written: a fighter's
    order — `config.first`, forging by need, a kill a road's need asks, the XP pick (the ×1.25 of an objective's
    and the task's monster stays), today's rule only with no admitted XP fight or at the cap; a worker's first
    tier is the fighters' road (work (a), its consumables, a tool) — an objective's needs go to today's rule; the
    gear craft to the tier the fighters wear next (top fighter + 5, down to a multiple of 5, at least 30) in place
    of the fixed 30; the sliver fights without the potion and a potion-only XP fight makes the potion a need; no
    NaN; read-only, where a fighter's seconds go (fight, rest, eating, walks) and what food would change — the
    chat's estimate is that rest is most of a win's seconds and that food priced at its chain's fleet-seconds
    never pays though the cook is a worker; nothing about food is built before that table. 027d was already in
    work, so 027e runs on top of it and both reports are read together.
72. **Reports 027d and 027e read; Fourth's loop, 027f** (2026-11-25, morning, `tasks/027f-train-loop.md`). Checked
    in the chat: `HEAD` = `origin/rework` = `44bb5f1` (`027e: level first`; 027d is `90597fe`). **Alex restarted
    the service on it**: run `42oo`, boot 09:11:08 UTC on 11-25, all five steps re-attached, 39 points.
    - **027d** (as built): a `task-visit` item; the task's monster in the pick's bonus; `src:tasks_coin` kills;
      the cancel; the model's draw a Weyl rotation over the pool at or below the character's level (the API
      states no draw rule); a fighter's items task is cancelled at its first visit. Its road: 43 / 51 / 56 / 101
      points (027c: 45 / 50 / 56 / 91); the rod on day 2.45, the gold tools on day 12.69; 275 tasks on purpose,
      3 as a by-product, 64 cancels; coins 2,177 earned, 1,206 spent, the bank 192 → 1,163; the coin steps 18.8%
      of the fighters' hours; the fallback 68 h.
    - **027e** (as built): the orders A and B, the cap 50, the sliver without its potion, no NaN; a leaf counts
      as a need by every parent it serves; the free pass keeps a fighter's tasks. Its roads from 11-25's World,
      start → final: day 14 39/34/39 → 39/33/39, day 21 39/42/39 → 43/37/41, First and Fifth at 50 on day 45
      (56 and never), points 97 → 106. **The pace is not the leaders'**: the fighters reach 45 on season days
      63–66; places 1–10 had a character at 40 before season day 30 and eight of them one at 45 by day 32.
      The fighters' hours on the final road: the pick 387, a need's kills 2,037, forging 730, the free pass 1,704
      (at the cap), the fallback 1,321 — **A.3 (a road need's kill before the pick, the chat's rule) makes the
      fighters material hunters**; Second takes no XP pick from weaponcrafting 30 to about day 13. Part D, from
      play: First 95 s a win of which 58 rest, 1,546 XP/h; Fifth 52 s of which 27 rest, 1,486 XP/h; nothing
      eaten; two cooked trout a win would give ×1.8 and ×1.6 XP/h for 1.2 and 1.0 worker-hours a fighter-hour.
    - **Invariant 3 fails in the replay on both commits** (88 and 14 checks, row E), older than both: a set names
      a potion only the rolled fights drink and the take leaves it out (the orc: 100% solved, 69.5% as worn); the
      solve does not read a worn pinned artifact (the Sandwarden: 76% against 47% with the Novice Guide). In play
      the gate refuses such a step and blocks the monster for 24 h. Not fixed.
    - **Fourth's loop** (found in the chat, `logs/raw/2026-11-25/08.log`): its train step of 11-23 22:23 UTC
      deposits and withdraws `skull_staff`, `skeleton_armor` and two `skull_ring` every 22 seconds; jewelrycrafting
      has stood at 23 for 33 h; four restarts re-attached it and the stall rule (5 × the level's 4.6 h) never
      fired. Alex was told the 🧭 button (planner off and on) may free it meanwhile. 027f repairs the loop and
      makes the stall count a level step's own work over restarts (60 minutes).
    - Also seen in `logs/status.json`: `kill:vampire@First` blocked for a day at "forecast 95%, won 24 of 28"
      (its XP pick); `kill:demon` blocked for Second and Fifth at "forecast 0% at the gate". Not looked into.
    Proposed to Alex for 027g, waiting for his answers: a need's kill goes to a worker where a worker is admitted
    and to a fighter only otherwise; food as a first-tier need of the road (the fighter eats what the bank holds,
    the cook's hours are a worker's); the take carries every potion its set names and the solve reads the worn
    pinned artifacts; read-only: XP an hour of other accounts' characters at combat 24–30 between board reads.

73. **Report 027f accepted** (2026-11-25, late morning). Checked in the chat: `HEAD` = `origin/rework` = `2d1dfa8`
    (`027f: the train item's loop`). **Alex restarted the service on it**: run `0n77`, boot 09:42:41 UTC on 11-25,
    all five steps re-attached, 39 points, the bank 117 of 130, 125,246 gold. The raw log's first minutes show no
    deposit-withdraw rounds (Second's train step hunts Blue Slime, Fourth gathers iron ore).
    - **027f** (as built): `exec.ts toWear` — gear a swap has withdrawn to wear is not cargo until the swap
      converges (`bankOff` and the items' full-bag tests leave it; with nothing else to bank the item ends paused
      and the step is blocked); held in memory, a restart costs one withdrawal. The stall: a level step's counter
      is its own work (XP, kill, gather, craft in its meter), its bound `LEVEL_STALL_SEC` 60 min of running; the
      block's why says what stood still. The other steps keep `max(20 min, 5 × unit)`. The task loop's items task
      had the same order of tests: repaired. 108/108, three new scenarios. The clock already summed over restarts;
      the old counter was every XP of the character, and the offerings and an event moved it.
    - **The report's decisions**: a working level step has no total time bound — kept as built (the chat: no cap
      until play shows a need); `consumables-supply-chain` blocks its two craft-level steps in `setup`.
    - **Fourth**: its step was dropped by hand at 09:17:42 UTC (🧭 off and on) after 120,516 s of running; it took
      `src:iron_ore@Fourth#1` (99 gathers for the Steel Axe).
    - **Second had the same loop** (found in the chat, `logs/journal/2026-11-25.jsonl`): `lvl:weaponcrafting:25@Second#1`
      (ended 00:58 UTC on 11-25, braked on the demon) spent 20,136 s of 27,216 at the bank — 404 deposits, 418
      withdrawals, `iron_shield`, `snakeskin_boots` and `skull_ring` 398 times each, `minor_health_potion` 39,602
      in and 39,608 out — and came out by itself. The same two paths; the repair covers it.
    - **From play, 00:00–09:18 UTC on 11-25** (027d's code until 09:11): First — fights 3.09 h, rest 4.92 h of
      8.9 h, 15,468 combat XP; Fifth — 3.10 h, 5.00 h of 9.15 h, 17,589 XP; each 4.7 h on `src:` kills and 4.1 h
      on the XP pick. The pick on the Vampire: 2,360–2,780 XP/h, rest 63–66% of the step's seconds.
    - **The trout is there and nobody eats it**: Third cooked 984 Cooked Trout (done 08:02 UTC, 81 min, for
      `cons:cooked_trout:ach:the_reaper:2`, ×401) and banked them; First's step of 08:42 and Fifth's of 09:18
      still say "rests (Cooked Trout is needed for …'s road to combat 50, not in the bank yet)". For 027g to read.
    - **Trout is a by-product**: Third's algae step at the Trout Spot gives 186 trout and 18–21 algae per 186
      gathers (1.5 h); the need is 4,400 gathers short. Cooking is 5 s a piece. Food for the fighters costs the
      cook's seconds, not fishing hours, while the algae is gathered.
    - `kill:vampire@First` (decision 72): the block of 02:52 UTC names the wooden-club set (24 of 28 won); the XP
      pick since fought the Vampire in the battlestaff set, 43 of 43 and 45 of 46.
    Still open with Alex, asked again in this chat: 027d and 027e accepted as they are; a need's kills to the
    workers; food — what the by-product gives, or more.

74. **Alex's answers; 027g** (2026-11-25, midday, `tasks/027g-fighters-seconds.md`). **Alex**: 027d and 027e are
    accepted as they are; a need's kills go to the workers; and why is the trout kept in the bank at all? (He took
    the_reaper for a cooking achievement; it is Death Knight kills, 233 left on 11-25, and the trout was its planned food.) Read
    in the code: `consumables.ts reservable` holds a food back for every work that scores better than the asking
    one, and the_reaper outranks a level; `restWhy` says "not in the bank yet" whenever a food need exists; the
    Death Knight is fought three at a time (its potions, 8 a kill), so the trout lies. 027g as written:
    - **A**: a `src:` kill is a worker's where a worker that is on is admitted; a fighter's only otherwise (then
      before its pick); the coins stay a fighter's.
    - **B**: no food is held, for no work and no event (potions keep their rule); a fight eats when eating is
      faster than resting in the fighter's own seconds and the bank holds the food; the cook cooks the raw food
      the bank holds (the by-products) as a first-tier need; no gather or kill step for food alone, behind the
      switch `FOOD_FISHING` (off); `restWhy` says what is.
    - **C**: invariant 3 (the take carries its set's potions, the solve reads worn pinned artifacts).
    - **D**, read-only: the others' combat XP an hour by level band from `logs/board/`.
    - Three roads (start, final, final with `FOOD_FISHING` on); committed whatever they say.

75. **The board read by hand; 027g amended; one page** (2026-11-25, midday, the same chat; 027g not started yet).
    **Alex**: concentrating on achievements now instead of levelling may cost time — a levelled hero completes them
    faster; the Roadmap shows the fleet's steps, plans and decisions too modestly — rework the interface, drop the
    Fleet and Character tabs, one big page; a day of board reads is there — analyse it and see what to repair.
    - **The chat's read of the board** (17 of the 50 accounts, 85 characters, the reads of 11-24 12:00 and 11-25
      08:00 UTC, 20 h; XP summed over level-ups by the `max_xp` table): combat XP an hour — brinko/Ding (42) 2,172,
      rs_appez/rs_eve (33) 2,097, aropan/Orumine (40) 1,712, **First 1,623**, brinko/Alekhine 1,591, **Fifth
      1,562**, br_lemes's five at 39 724–1,527; medians by band: 20–29 180, 30–34 415, 35–39 1,126, 40+ 870. The
      fleet's 84k combat XP is the 4th of the 17. The pace of 11-24/25 is not behind; the gap (27 against 39–44) is
      the weeks before the roles.
    - **They eat, they do not drink**: 26 of 85 carried cooked food (rs_eve 39 Cooked Bass, Ding beef and bass,
      Alekhine 57 Cooked Rat Meat); 10 of 85 wore a potion in a utility slot, two of them Second and Fourth.
    - **The crafts follow the fighters**: brinko 44 / 39·40·40, aropan 42 / 39·40·40, _zero_ 41 / 35·38·35,
      Alrick00 42 / 35·35·35, br_lemes 39 / 30·33·32, joamus 36 / 32·34·32; this fleet 27 / 22·25·23. At 1,600 XP/h
      a fighter is at 30 in about 1.3 days and at 35 in about 4.5; each craft is 30–35 h of training from 30.
    - **The neighbours at 30–33 mine** (Everywon: five characters, 95–110k mining XP each, 400 combat XP/h;
      jowrjowr the same): no model. rs_eve at 31–33 fights the Imp in this fleet's tier of gear with a Skull Wand
      (weaponcrafting 25, what Second trains for) and a Slime Shield; br_lemes's five at 38–39 fight the Imp too.
    - **027g amended**: A.1 — a road need's monster joins the pick's `bonus`, so what drops within 25% of the
      pick's rate stays with the fighter and only the rest goes to the workers (their craft hours are the next
      limit); D — the board's first day on all 50 accounts and every read, into `docs/strategy/board/2026-11-25.md`
      (XP an hour by band, food and potions, the crafts against combat, where the hours go); the roads' table shows
      the day each craft reaches 30 and 35 and a worker's hours on an objective's needs.
    - **On achievements**: since 027e (live 09:11 UTC) a fighter takes an achievement only on `config.first`, with
      no admitted XP fight, or at the cap; the_reaper's chunks in the journal are of the night before. Nothing more
      is cut in 027g.
    - **One page** (proposed, waits for Alex's word on the blocks; the task after 027g, as 028 — the gear road
      029, group bosses 030): Roadmap, Fleet and Character become one page — a card a hero (role, levels, what it
      wears, the step with its progress, the reason in parts, the next steps, the last day's hours and XP an hour),
      the fleet's plan in levels (combat and the gear crafts by day against the gear they open), who supplies whom,
      the achievements folded below; no manual actions but the 🧭 switch.

76. **One page; no manual play; 028** (Alex, 2026-11-25, midday, `tasks/028-one-page.md`). **Alex**: the blocks are
    right; every manual action goes — he steers the fleet through the planning chat, and in the coming seasons
    there is to be no manual work at all. 028 as written: (A) data only — a step's reason in parts beside its
    `why` (the rule of the role's order that took it, the goal, for whom, why this one, the limits, up to three
    next candidates), the road's day lines with every character's levels and the gear made, a `needs` line of the
    outlook's child, a synced 24-hour signal a hero from the journal's records; (B) the page — the season strip,
    five hero cards, the plan (a chart of levels by day, who supplies whom), blocked, the achievements and the
    skills grid folded; (C) the Fleet and Character tabs, the action bar, the queue editor, the inventory's
    buttons, the manual offerings and group-fight sections, the walk mode, and the buy / sell / craft / bank
    buttons of the other tabs are deleted with the code only they used; the 🧭 switch, the achievement knobs, the
    fight floor and the two ↻ stay. No decision of the planner changes. It runs on top of 027g. **The manual
    group-fight panel goes with it: boss fights wait for their task (030).** The gear road is 029.

77. **Report 027g read and accepted** (2026-11-25, late afternoon; a new chat). `c03bff4` on `origin/rework`; Alex
    had restarted the service on it before the chat asked: run `ghfm`, boot 15:56:46 UTC on 11-25, all five steps
    re-attached, 39 points (the fighters' re-attached steps still carry the old "rests" plan; the new rule shows from
    their next step).
    - **The road** (start `2d1dfa8` / final): First and Fifth 33/33 → 31/32 on day 3, 36/35 → 36/36 on day 7,
      39/39 → 41/40 on day 14, 43/41 → 45/45 on day 21, 48/48 → 46/46 on day 42; 50 on days 45/45 → 48/47; Second
      at 35 on day 15 → day 43; 106 → 101 points. A win on the pick: 51 + 74 s → 49 + 14 + 3.9 s.
    - **Where the fighters' hours go before the cap** (the chat's reading of the hours table): the pick 409 h, a
      need's kills 1,050 h (monsters no worker is admitted for — the workers stand at combat 24–26), forging 730 h
      (Second), "no fight admitted" 1,027 h from day 13.7 (the pick asks a Health Boost Potion a fight; Third cooks
      328 h against 14 and does not brew). The leaders at 45+ fight the same monsters in level-40 weapons with food
      and no potion: the wall is the gear.
    - **The report's decisions, settled in the chat**: 2 — a step's food up to half the bag (into 029); 4, 6 — as
      built; 5 — invariant 3 passes with its first test rewritten to follow the take; the solve's miss on the whole
      pool (73.5% where the gear alone solves to 77%) stays known and parked; `FOOD_FISHING` stays off. 1 and 3 were
      put to Alex (decision 78).
    - **From play, 09:42–15:56 UTC on 11-25** (027f's code): First and Fifth one level each (27 → 28), fight about
      1,700 s and rest 3,200–3,300 s of a 1.5 h step at the Vampire. Second's weaponcrafting level 22 → 23 took
      6.8 h: of 10,875 s metered, fight 4,740, rest 3,844, craft 89. Third's gearcrafting step 0 of 1 after 5.5 h.
      **Fourth trained nothing**: `lvl:jewelrycrafting:30` and `:25` blocked at 10:11 and 10:13 UTC ("inventory full
      of protected working stock": the hunt's set, 116 potions and 16 Steel Bars), six hours each; it mined gold for
      `professional_miner` instead.

78. **Alex's answers; the fleet levels the crafts; 029** (2026-11-25, late afternoon, the same chat,
    `tasks/029-fleet-levels-crafts.md`). **Alex**: who cooks is the chat's call ("you steer this gang now"); the
    fleet is plainly behind in weapons already, and armour is not to be forgotten — maybe send the whole fleet to
    level the crafts; 028 first, he wants to see the new page. Settled in the chat:
    - **Yes, as a rule and not as a one-day sprint.** A crafter spends about 80% of a level hunting and resting
      and a minute or two crafting; the model prices a craft level as the atlas's hours × `craftK` and cannot see
      help. On 027g's road the crafts reach 35 on days 9–12 and 40 on days 21–42 where the fighters reach 35 on
      days 5–6 and 40 on day 14. To 30 alone the help about pays for itself (a day of two fighters against a day or
      so sooner); the gain is at 35 and 40, where the crafts trail by weeks.
    - **029 as written**: (A) a gear craft's next level under `craftTo`'s target is a parent of supply (the
      training recipe's batch); its leaves are first-tier needs; a training's kill is a fighter's before its pick
      (`TRAIN_HUNT`, on); the train step is first-tier and crafts from the bank, a hunt inside it eats; the train
      step's hours and the forward model follow the bank. (B) Fourth's bag; cooking is Fourth's; a step's food up
      to half the bag; **Second stays a worker (`fighterFrom` goes): two fighters until the chat says otherwise**
      (supersedes decision 64's "third fighter from weaponcrafting 30"). (C) read-only: the weapon and armour the
      fighters wear by day, the first level-30 and level-40 weapon, where they wait. Four roads (start, final,
      `TRAIN_HUNT` off, Second's `fighterFrom` as it was); committed with `TRAIN_HUNT` on whatever they say.
    - **Order**: 028, then 029 on top of it, both run by Alex in Claude Code; the two reports in one new chat; one
      restart after their acceptance. 028's "Where this starts" was amended to leave `tasks/029-…md` alone.
    - **Renumbered**: the crafts are 029, the gear road 030 (what is made at 30, 35, 40 and the potion wall, on
      029's read-only tables), group bosses 031.

79. **The board read whole; 026b, a parallel session** (Alex, 2026-11-25, evening, the same chat,
    `tasks/026b-board-reading.md`). **Alex**: can more be drawn from the other players' logs? A separate task in a
    parallel Claude Code session is fine. Found in the chat: a read holds each account's achievements with every
    objective's counter (`combat_kill` by monster, `gathering`, `crafting`, `recycling`, `favor`, `task`, `use`)
    and `completed_at` for the whole season; 027g's part D read the characters only. Zetark between 14:00 and
    16:00 UTC on 11-25: bass 2,388 → 2,479, obsidian bars 16 → 19, one task. The first day's table already shows
    the largest distance: a gear craft gains 90–170k XP a day where an account trains it (uaprsf's weaponcrafting
    154,578, Wudagem's gearcrafting 167,000) against this fleet's 17,674 / 10,699 / 1,424. 026b as written,
    read-only, no engine, no git write, new files under `docs/strategy/board/` only: (A) how a craft is levelled
    fast — the recipe, who brings the materials — and what of 029's part A that supports; (B) what they fight
    level by level and the seconds a kill where a counter isolates it; (C) the sets by band with the craft levels
    they ask; (D) which achievements came after 39 points; (E) favors, tasks, events and idle time a day; (F) the
    three fastest fleets of this one's size, read by read. 028's and 029's "Where this starts" let its files lie
    uncommitted; 029 reads its "For task 029" lines if the report is there. **If 026b ends before 029 starts, its
    part A is read in the chat first and 029 amended where it says so.**

80. **Report 026b read; 029 amended before its start** (2026-11-25, evening, the same chat; 028 still in work, no
    commit after `c03bff4`). 15 reads, 30.7 h, 50 accounts; the tables are `docs/strategy/board/whole-1.md`
    (`tools/whole.mjs`), uncommitted — the next task's commit takes them.
    - **Crafts**: the 19 crafters with 30,000+ XP in a day made a median 7,032 craft XP an hour while training
      (Second 1,745, Third 1,071), in bursts from the bank; the whole account supplies — a gold miner in 14 of 19
      windows (every level-30 recipe asks 7–8 gold bars), fighters at the drop monsters for no XP; under 30 a
      recipe 6–10 levels under the craft (level-15 rings at jewelry 21–28: 12,000–19,000 XP an hour), the
      level-30 tier from 30; recipes of a level switch with the stock. 23 → 30 is 102,400 XP: 59 h at Second's
      pace, 15 h at the median's.
    - **Fights**: the vampire is the right pick up to 29 (First's and Fifth's intervals are the best of level 27);
      the imp from 30 (best 6,200–6,500 XP/h at 30–32; rs_appez at 31–33 with a skull wand 25 and cooked bass:
      95 s and 100 XP a kill), the owlbear at 34–39, cultist_acolyte at 42–43, goblin_wolfrider and bat at 44–46.
    - **Gear**: the 28–32 best quarter wears a level-30 weapon, slime_shield 20, steel or royal skeleton armour,
      a dreadful or topaz amulet, no potions (122 of 128 utility slots empty). With no event or boss drop:
      skull_wand and dreadful_staff (wc 25), greater_dreadful_staff (wc 30), the royal skeleton set and
      flying_boots (gc 30), the level-30 rings, topaz amulet (jc 25). gold_sword, perfect_bow, the gold armour ask
      demon horns (an event); slime_shield and the dreadful amulet a king slimeball (the boss, task 031). First
      wears an adventurer_vest 10 and both an iron_shield 10.
    - **Tasks**: this fleet finished 0 in 30.7 h (median account 8.6 a day, best quarter 23.4); First holds a
      chicken task at 0/248, Fifth a flying snake task at 0/367.
    - **Rates a day** (median / best quarter / this fleet): favors 7.8 / 10.9 / 7.8; food leaving bags 297 / 584 /
      73; idle reads 0% everywhere. **Achievements after 39 points**: expert_miner, expert_lumberjack (2,277 dead
      wood left here), worker, cabinet_maker first, then cultist_purifier and the combat ones at 33–40.
    - **The twin is Zetark** (36 points; +9 combat levels in 30 h against this fleet's +10): its crafters fight at
      their craft's level, a miner supplies gold, a level-30 weapon and armour at 30.
    - **029 amended**: "What is" carries the board's lines; A.2 — one picker at the fleet's price, the choice may
      follow the stock; A.3 — the fighter hunts a training's drop whether or not it gives XP; read-only C.3–C.6 —
      craft XP an hour while training against 7,032, gold against the first level-30 batches, the day the road
      makes each of the board's pieces with no event drop (and the rule that stops the rest), and why 027d neither
      works nor cancels the fighters' tasks. **For 030 (the gear road): the pieces above as its list, the imp from
      30, tasks that name the pick's monster.**

81. **Reports 028, 029 and 030; no potions, a kitchen; 031** (2026-11-26; written down on 11-27 from the task
    files, the reports, `.git` and the journal — the chats of 11-26 did not update these notes, so what they
    weighed beyond this is not recorded).
    - **028** (one page) is `6867428`, **029** (the fleet levels the crafts) is `2d3f66e`; Alex restarted on
      `2d3f66e` — run `udbv`, boot 07:25:54 UTC on 11-26. **030** (weapons before potions) is `d2fd93c`; Alex
      restarted on it — run `szzd`, boot 11:23:40 UTC on 11-26. All on `origin/rework`.
    - **The chat's calls on report 030**: `GEAR_FIRST` stays `all` (the fighters 50 / 50 on day 42 against 46 / 46
      and 45 / 45); its decision 2 — no level-35 weapon on any road, each asks a Diamond, and from combat 40
      `PER_SLOT` keeps only level-40 weapons that weaponcrafting (37 on day 42) cannot make — is left; the speed
      comes after 031.
    - **Alex (11-26)**: by what the other players show, potions are worth next to nothing — make none. After the
      chat read the others' food (24 of 25 leading accounts keep a cook at 40+ and a fisher at 30+): Third is the
      kitchen, fishing and cooking, instead of the alchemist.
    - **031 as written** (`tasks/031-no-potions-a-kitchen.md`): `POTIONS` off whatever the roads say — no potion
      is a need, the bank's are drunk until gone; `KITCHEN` — Third crafts gearcrafting and cooking and gathers
      fishing, alchemy is nobody's lane, the bank's raw food is cooked before the rest of (1a) while a fighter
      rests, the kitchen's levels rise to the next food tier; committed on only if the later fighter reaches 50 no
      later than without it.

82. **Report 031 read; the kitchen goes on, 031b; the market asked of Alex** (2026-11-27, morning; a new chat).
    Checked in the chat: `HEAD` = `origin/rework` = `fd8b44c`; `logs/status.json` and the journal — Alex restarted
    before the chat asked, run `tmek`, boot 07:55:08 UTC on 11-27, all five steps re-attached, 42 points.
    - **The road** (11-26 is day 1; `d2fd93c` / committed / kitchen on): combat 40 — First 23 / 21 / 21, Fifth 23 /
      19 / 18; combat 50 — First 42 / 33 / 34, Fifth 39 / 33 / 32; points on day 42 — 68 / 71 / 74; the first
      level-30 weapon — day 6 / 9 / 4; the fighters' rest to day 42 — 404 / 307 / 209 h. The potions took 258 h of
      the workers' time; it went to train steps (1,383 → 1,654 h). The road to day 42 takes 2,127 s (030: 5,507 s),
      the 21-day outlook 1,364 s, `check -- planner` 5,220 s. No level-35 weapon on any road; weaponcrafting 37 on
      day 42. Potions off costs `cult_destroyer` (2) and `cursed_wood_blessed_victory` (1) on the road.
    - **The kitchen is on (the chat's call; Alex's word of 11-26 stands).** D.3's rule turned on one day of one
      fighter. Play on `szzd` (20.5 h): First rested 5.1 h of 18.0, Fifth 6.7 h of 16.3; the fighters spent no
      hour on the XP pick (tasks coins 6.2 h and 10.3 h, the rest a training's kills) until 06:28 UTC on 11-27; the
      three workers spent 26.5 of their 56.5 h on iron ore. At 00:00 UTC on 11-27 the bank held no cooked food
      and 12,713 raw (trout 4,140, chicken 2,916, gudgeon 2,193, shrimp 1,720, wolf 929, rat 424, beef 391); the
      cooking lane is Fourth's at 26, under the rat meat's 30. **031b** (`tasks/031b-kitchen-on.md`): the one
      word, the short gate, commit and push, then the planner check; read-only — the kitchen's first day on the
      11-27 World, and which achievements the replay's rows B, E, G lost (112 → 99, 87 → 80, 86 → 62, not looked
      into in 031). **A restart follows 031b's push.**
    - **Gold and the Grand Exchange (found in the chat; asked of Alex).** The bank's gold: 101,962 at 11:23 UTC on
      11-26, 127,544 at 07:55 UTC on 11-27 — about 30,000 a day, spent on nothing (an expansion's cap is 60,000,
      the next one costs 112,000). The 07:55 UTC read of `logs/market/` (lowest ask, units at it / in all):
      `elderwood_staff` 1,498 (1 / 6), `perfect_bow` 1,750 (2 / 2), `death_knight_sword` 2,979 (3 / 19),
      `royal_skeleton_armor` 2,049 (2 / 4), `royal_skeleton_pants` 1,800 (1 / 1), `royal_skeleton_ring` 1,578
      (2 / 20), `gold_ring` 1,199 (3 / 12), `steel_bar` 250 (91 / 397), `iron_bar` 250 (37 / 157),
      `hardwood_plank` 80 (188 / 188), `mithril_bar` 570 (10 / 100), `diamond` 45,000 (2 / 2). The fighters at
      combat 31 wear a Battlestaff (20), skeleton armour (20) and an iron shield (10). Buying is Alex's to decide
      (what is spent). If yes: 032 is the market — a purchase as one more source of a need, gold against hours,
      under a budget; if no: 032 is the weapons past 30. The speed after either.

83. **The market, carefully; 032** (Alex, 2026-11-27, morning, the same chat, `tasks/032-market.md`). **Alex**: let
    us try the market — the leaders will be putting what we need there; the one thing: be careful with prices.
    - **What careful means here (the chat's rules, in the task as B.1–B.5)**: (1) only a need the plan already
      holds, only its shortfall, one copy a wearer; never potions, food or their ingredients (decision 56 stands);
      nothing is sold, no buy order is placed. (2) It pays in hours: gold ÷ `config.goldPerHour` (300; the fleet
      earns about 250 a character-hour) plus the trip is at most half the own chain's hours — a steel bar at 250
      is about 50 minutes of gold against some 5 minutes of mining, so it is refused; an Elderwood Staff at 1,498
      is 5 hours against a chain of days. (3) A fair price: the ask is within 1.25 × the median of the code's
      trades of 7 days (`/grandexchange/history/{code}`), or, with no trade, of its lowest asks over 72 h of
      `logs/market/` once it has been on sale for a day; no reference, no purchase. (4) The purse: 10,000 gold a
      purchase, 25,000 a UTC day (`config.market`, 0 = off), the bank's floor, fares and a due expansion kept; a
      need that fails only here is "wanted" and shown, so the Diamond (45,000) comes to Alex as a line, not as a
      purchase. (5) At the counter the order is read again by its id and bought only at the planned price.
    - **Where it lives**: the live World carries the last read's sell orders; the forward model has no market, so
      the outlook and the roads stay what they are and purchases show up as the bank's stock.
    - **Read-only in 032**: the first shopping list (before anything is built); the pieces on sale the plan does
      not ask for (drops, pieces above the craft's level) and what they would change for the fighters; what the
      bids would pay for the bank's surplus; the Diamond's trades and the level-35 chain with it bought.
    - **Order**: 031b first (a restart after its push); 032 when 031b's session has ended; report 032 in a new
      chat, its part A read before the restart.

84. **The "wait" on the page is this machine's clock; 032's part E** (2026-11-27, late morning, the same chat; 031b
    in work). **Alex**: the logs show heroes idle for 2–3 hours in places — why? Found in the chat: no hero stood
    still — over 11-26 and 11-27 no step followed its predecessor's end by more than two minutes; the 2–3 h are the
    grey `wait` of the card's last 24 h, a little after every action. `waitCooldown` compares the server's
    `cooldown_expiration` with the local clock, and this machine's clock runs slow by about 0.1 s an hour between
    Windows' syncs: `wait` ÷ actions climbs 1.0 s (11-26 00 h UTC) → 2.8 s (17 h), falls to 0.5 s after a sync
    (19–20 h), climbs again to 2.0 s (11-27 10 h); Second gathers ash every 23.03 s on a 21 s cooldown. 9.9 h of
    `wait` in 21,499 actions on `szzd` and `tmek`, 9% of the metered seconds; about 0.5 s an action is the request
    itself, the rest — some 6 hero-hours a day — is the clock. **At once** (Alex, by hand, an admin console):
    `w32tm /resync`. **For good**: 032's part E — the wait is the echo's remaining seconds from its arrival, not the
    local clock against the expiration; a check with the fake's clock 3 s off either way. To hold against it after
    the restart: `wait` ÷ actions by hour stays near 0.5 s. Beside it, seen and left: the card's "h of steps" does
    not count interrupts (events and offerings, an hour each) nor a re-attached step's seconds before a restart.
    **Done by Alex at 11:41 UTC** (`net start w32time`, a peer list, `w32tm /resync`, the service set to start
    itself): the clock jumped 1.9 s and Third and Fourth gather iron every 24.2 s where it was 26.2 s.

85. **Report 031b read; the service is on it** (2026-11-27, midday, the same chat). `HEAD` = `origin/rework` =
    `fd3a9cb` (`031b: report`, after `0a7421b`); Alex restarted — run `szqp`, boot 11:50:00 UTC on 11-27, the five
    steps re-attached, 42 points. Besides the one word, `check-onepage`'s whys and its road (48 → 84 h) followed.
    - **To hold play against** (the report's B.1, the 11-27 World, 24 h): Third's next step after its running iron
      ore is `mat:cooked_gudgeon` ("worker, the stock first", 1.5 h); 3,440 cooked units in the day (cheese 1,280,
      gudgeon 1,080, chicken 1,080) against 0; the fighters' rest 3.6 h each against 7.2 and 6.9 h.
    - **The replay to the deadline fell again**: 87 / 95 / 91 / 74 / 58 (031: 90 / 99 / 94 / 80 / 62; 030: 78 / 112 /
      94 / 87 / 86). What rows B, E, G lost against 030: the alchemy levels' achievements (4–6 points: alchemy is
      nobody's lane) and kills the model admitted only with potions — `its_malefic`, `closing_the_gate`,
      `corruption_eradicator`, `cultist_purifier`, `the_reaper`, `king_of_the_goblins`, `cult_destroyer`. The
      near road gains (50 on day 33, 74 points on day 42), the far end loses until the gear carries those fights.
      **Left open, after the market**: the weapons past 30 (those kills on gear), and alchemy back as a lane for
      its own achievements only.
    - **Next**: 032 may start (031b's session has ended); its report in a new chat.

86. **The near road, not the season's; the others' path as the guide** (Alex, 2026-11-27, midday, the same chat).
    **Alex**: let us not labour over the whole route — what is to be done up to 30–35 is plain, and the thing now is to
    get what is needed there fast; playing the roadmap to the season's end is dear, slow and not to be trusted. And
    the read of all the players is piling up: their path can be followed and ours fitted to it — it looks much the
    same for everyone. What the chat makes of it:
    - **No task is judged by the far end any more.** The replay to the deadline (`check -- planner`'s five rows, 87
      minutes) and roads past 14 days are neither a gate nor a proof; a task is proven by its checks and, where
      days matter, a road of at most 14 days. `check -- planner` runs only when the invariants' own code is touched.
      Decision 85's "the far end loses" is noted, not acted on. The speed task shrinks accordingly.
    - **The yardstick is what the accounts at 30–35 wear and complete** (the 10:00 UTC read of 11-27, four accounts
      around this one read in the chat). In 24 h this account went 29th → 33rd with no point (42); Everywon +9
      (46), sqidking +7 (44), Eloimaya +4 (45), Zetark +3 (39). All four hold `the_reaper` (here 40 / 250 Death
      Knights, blocked under the floor); sqidking and Eloimaya took `cultist_purifier` (4) on 11-26 and 11-27;
      Everywon `diamond_in_the_sky` (3; all five of its characters mine at 39–40). **Worn**: a level-30 weapon on
      every fighter (gold_sword, elderwood_staff ×2, perfect_bow, obsidian_battleaxe), a `slime_shield` 20 on 13 of
      15 characters, steel armour / legs / boots 20 as the base, gold, obsidian or royal skeleton pieces 30 on the
      fighters, topaz or dreadful amulets; cooking 40–41 on eight of Everywon's and Zetark's ten characters
      (sqidking's cook 50 with fishing
      41). sqidking's fighters stand at 41 / 40 with crafts at 29 / 33 / 26 and wear mithril_platelegs 40 that its
      gearcrafter cannot make. This fleet's fighters at 31: battlestaff 20, iron_shield 10. **Gold moves**: in the
      same day Wudagem −381,000, Donatien −371,000, Turbofish −341,000, br_lemes −100,000, Zetark −79,000,
      sqidking −61,000 (what on is not in the read).
    - **032b** (`tasks/032b-market-no-source.md`; 032 was already in work, so its file stays as it was read).
      **Alex**: would it not be better to kill the boss ourselves? It is: `slimed_to_none` is done since 11-26, so
      the plan can fight the King Slime (level 15, 1,000 HP; 1–2 king slimeballs one kill in 12, about 48 kills a
      shield), but a boss is left out as the source of a drop. 032b as written: a boss a character is admitted
      against alone at the floor is a source of its drops like any monster; the piece that asks the drop is a
      candidate and a need; the market stands beside it by 032's rules (rule 2 picks the cheaper of kills and
      gold; with nobody admitted, rules 3–5 only); read-only: the neighbours' kit piece by piece against today's
      plan, the King Slime's hours against the market's gold, the cheapest set that admits the Death Knight at 31,
      33, 35, and who is admitted against the other five bosses of `around_the_world` (5). No road past 3 days, no
      replay. Order: 032, then 032b on top of it with no restart between; both reports in one new chat (032's
      shopping list read first), one restart.
    - **After 032: the board's road (033)** — a standing table from `logs/board/`: by combat band what the accounts
      wear, what they fight and the order their achievements come in; the fleet's targets at 30–35 taken from it
      rather than from a played season.

87. **Reports 032 and 032b read; what the fleet cannot make is bought, 032c** (2026-11-27, afternoon; a new chat).
    `HEAD` = `origin/rework` = `122a769` (`032b: report`; `d702672` 032, `d5fe240` 032b); the service still ran
    `fd3a9cb` (run `szqp`) at 13:29 UTC, 42 points, 133,333 gold. Both accepted as built; **Alex
    restarted at 13:45:17 UTC** (run `1cxk` on `122a769`, the five steps re-attached, 42 points, 133,971 gold; no
    purchase in its first minute — the workers' steps in flight end first).
    - **032**: 121/121; nothing moves without a market (the 96 whys, 437 of 437 decisions over 3 days). The first
      tick by its part A: an Elderwood Staff for Fifth (1,495), owlbear hair ×28, red cloth ×21, lizard skin ×8, green
      cloth ×2 — 5,356 gold for about 182 h of the plan's own chains; nothing refused for its price, nothing wanted.
      Part E: the cooldown is waited on the game's clock (the echo's `started_at` gives the skew). Its decisions 2
      and 3 (the first purchase waits a decision; a purchase refused at the counter blocks 6 h) stay.
    - **032b**: 122/122. The slime shield is a need for First and Fifth; **the King Slime is no source**: potion-free
      nobody wins it alone, and with the bank's potions a win takes 20–29 minutes — 35 h of kills for six slimeballs
      against 1,638 gold (the chat's "about an hour a shield", said to Alex beside decision 86, was wrong by that
      much). So the 14 the plan is short of are bought (3,822 gold; reference 319, 33 trades). The window (a piece
      more than ten levels below is a candidate where its slot has none inside and it beats the worn one) stays. The
      Death Knight potion-free: Gold Platelegs + Obsidian Armor + Topaz Amulet admit both fighters at 31; the armour
      is 323 h of chain and the amulet falls to `PER_SLOT`. The other five bosses admit nobody alone, at any set.
    - **Found in 032's C.1, the largest thing in both reports**: two perfect bows on sale (2 × 1,750, reference
      1,750, 7 trades) make the Imp the pick and lift the fighters' XP a second by 74% and 66%; no candidate, since
      the recipe asks demon horns (an event nobody can join). The Imp drops the demoniac dust (1 in 12) and the
      pieces of obsidian (1 in 50) the obsidian set waits for. **032c** (`tasks/032c-bought-pieces.md`): a wearable
      on sale the fleet cannot make is a bought candidate (fair by trades, inside the purse, a need by today's rule,
      at most two a slot); beside it, the chat's tightening — with no chain to compare, a purchase needs a reference
      from at least 3 trades (an asks-only reference is the sellers' own price; with rule 2 void it was the only
      judge); read-only: the fighters' weapons before and after, three days with the bows, the Death Knight with the
      market counted, the kills that rest on the bank's potions. **Alex (the same chat): yes, of course, let it buy**
      (about 3,500 gold for the bows, inside 032's caps).
    - **To hold against play after the restart**: the first purchases and their `spend` records; Third's
      `gear:slime_shield` once six slimeballs are banked; `wait` ÷ actions near 0.5 s an hour, no 499.
    - **Order**: 032c may start; its report in a new chat, a restart after it; then the board's road (033).

88. **Report 032c read; the fighters do not level, 033** (2026-11-27, afternoon, the same chat — Alex brought the
    report there). `HEAD` = `origin/rework` = `05e15c4` (`032c: a piece on sale is a candidate`, after `df355f7`
    `Rework notes`); **Alex restarted before the chat asked** — run `wi4r`, boot 14:40:44 UTC on 11-27, 42 points,
    132,005 gold. Accepted as built: 125/125; nothing moves without a market; `decide` 7.63 → 7.78 s.
    - **The market's first hour in play** (run `1cxk`, `122a769`, the journal's `spend` records): king slimeball ×6 at
      273 (reference 319), lizard eye ×2 at 175 (175), owlbear hair ×8 at 74 and ×2 at 75 (95.5) — 2,730 gold, every
      purchase at or under its reference. One miss: after the 8 hairs the next decision took the emptied order ("the
      order is gone", a 6 h block on `buy:owlbear_hair@Second`); 032c's `soldFrom` repairs it.
    - **032c as built**: a wearable on sale the fleet cannot make is a bought candidate (two a slot,
      `BOUGHT_PER_SLOT`); with no chain to compare a purchase needs 3 trades (`MARKET_MIN_TRADES`; refuses nothing
      today). Its first tick on the 00:00 World: a Perfect Bow for Fifth (1,750, `cultist_purifier`), two Death Knight
      Swords (2,979 each, `king_of_the_goblins`, one for First), five materials — 13,415 gold. The Death Knight
      potion-free: Gold Platelegs + Gold Boots + Royal Skeleton Ring ×2 (p 0.91); Fifth's needs hold all three. Its
      decisions: First's road need cannot ask for the bow (gear work (a) judges the pick's monster only, and with H0 ∞
      keeps the fastest set — a Greater Dreadful Staff whose cyclops eyes rest on potions); a banked piece is
      anyone's; both left by the task.
    - **Found by the chat in the journal, and it outweighs the bows**: the fighters do not level. 11-27, 00:00–14:40
      UTC — First 9.5 h on a training's kills, 3.2 h on a need's kills (coins), 2.3 h on the pick: 850 combat XP;
      Fifth 8.9 / 3.2 / 2.1 h: 1,260 XP (11-26: 13,926 and 14,432). They kill sheep, slimes, cows, highwaymen and
      flying snakes at 0 XP for the crafts' training (`TRAIN_HUNT`, 029). First stands at 31 since 21:47 UTC on 11-26,
      Fifth since 05:34. 032c's C.2 says the same of the next three days (139–141 of 144 fighter-hours on a
      training's kills; with bows banked the workers wear them). The cause is decision 78's order, built on Alex's
      "the whole fleet levels the crafts"; with the market selling the level-30 pieces the trade has turned.
    - **033** (`tasks/033-fighters-fight.md`): `TRAIN_HUNT = false` (027g's `workerHunts` again); no fighter's step
      for coins on a task whose monster gives it no XP; a worker's fight step leaves the fighters' pick weapons in
      the bank; read-only: three days of road before and after, and with the market's weapons banked. **Waits for
      Alex's word**: the crafts will level slower, on three workers.
    - **Seen, for the task after**: no potion has been drunk since 07:55 UTC on 11-27 (the bank holds 572), yet a
      bill admits a kill with them where the step fights potion-free — 10 of the 32 kills behind today's needs (032c's
      C.4). One verdict, potion-free, for every monster (as 032b made it for a boss) is the next task; what to do
      with the stock is Alex's.
    - **Order**: 033 on Alex's yes, a restart after it; then the one verdict (034), then the board's road (035).

89. **Levels first, by a plan from the top** (2026-11-27, evening, Alex). After 43 tasks in ten days Alex: the work is
    buried in details, the main thing — strategic planning — is not solved; planning is done in place, from what
    the fleet does at the moment. His goal, restated: **a clear way to level the characters to a high level, the
    achievements closed on the way where the level allows** ("better lose a week and then fly there in two hours");
    the goal of 11-18 (points per hour down the whole list) was put wrongly. He cannot re-check the chat's
    reasoning, so the references to the board's accounts are the check.
    - **`docs/season-plan.md`** (written by the chat from the board read of 11-27 16:00 UTC, 026b's reading and
      024's base): four stages by the fighters' level (31 → 35 → 40 → 45 → 50, at 30k combat XP a fighter a day:
      1, 6, 13, 21 December), then the walk; a stage names the monsters, the set, the crafts' and gathering levels
      and the achievements on the way, each line with its count and named characters.
    - **What it settles**: two fighters now, Second the third at weaponcrafting 30, Third and Fourth workers for
      good (Pischke: 78 points with four workers at combat 1); the crafts to 30 and no further before the fighters
      pass 40 (Zetark: top combat 39 on 30 / 31 / 25); fishing is the gathering hole (27 against 38).
    - **How we work from here**: the plan first, the engine follows its current stage (the stage's targets as data;
      the task for it is written after Alex accepts the plan); what is seen in play goes to a list and is fixed in
      batches, only where it costs the stage its hours; once a day four numbers against the plan.
    - **Frozen**: the one verdict (034), the board's road (035, absorbed by the plan), the gear road and group
      bosses (the plan's stages), the Lab. The chat's own proposal of a King Slime rule for 033 is withdrawn.

## Tasks
| # | What | State |
|---|---|---|
| 001 | Read-only audit → `docs/audit/code-audit.md`, `docs/audit/domain-rules.md` | done, `f252937` |
| 002 | Offline harness: fake game, virtual clock, scenarios, `npm run check` | done, `2d13f27` (the pre-audit offerings work went in as `aa63544`) |
| 003 | Runner fixes: `buy` never buys; the gear swap's bank-tile sweep (helper ping-pong); 486 after a 500 | done, `e847b11`. Accepted 2026-11-18; Alex restarted the service that day, so it runs this code. |
| 004 | The achievement map → `docs/design/achievement-map.md`, `docs/design/snapshot/`, `scripts/design/achievement-map.mts` | done, commit "004: achievement map". Accepted 2026-11-18. No engine change, no restart. |
| 005 | The planner's design → `docs/design/planner.md`; with it, the map checked against the leaderboard (four public reads) | done, `72b726f`. Accepted 2026-11-18. No engine change, no restart. |
| 006 | Movement knows layers; free transitions are walked; 598 is an answer; the `train` item's node; the backpack wish dropped; read-only: why offerings run at 8–11 of 15 | done, `929017d`. Accepted 2026-11-18. **Engine change: Alex was told to restart the service on 2026-11-18**; the next planning chat asks whether it happened. |
| 007 | The planner's core, pure: `src/plan/planner/*` and `scripts/check-planner.mts` (first steps, first week, the replay to the deadline) | done, `13ac755`. Accepted 2026-11-18. Nothing imports it: no engine change, no restart. |
| 008 | The runtime: `src/state/planner.ts`, the step loop, blocks and stalls, `interrupt()` (offering, merchant, event, claim), the `claim` item, the guards, 598 as a vanished target, the smallest UI; Fifth on by default | done, `f3a476f`. Accepted 2026-11-19. **Engine change: Alex was told to restart the service on 2026-11-19**; from that restart Fifth is the planner's. The next planning chat reads `logs/dev.log` for the trial. |
| 009 | The core's second round (decisions 20, 23): gear by need, supply through the bank, alchemy, the price of a level gate, roles, the pool, the forward model; the replay again, with a "win is enough" row | done, `52e7f44`. Accepted 2026-11-19 (decision 25). **Engine change: Alex restarted the service on 2026-11-19 at 14:57 UTC**; all five steps re-attached. |
| 010 | The live round (decision 27): what a potion costs, the brake per target, offerings that catch up, the first hours of the chains read from the log | done, `93790c7`. Accepted 2026-11-19 (decision 28). **Engine change, live: Alex restarted the service on 2026-11-19 at 16:22 UTC**, before the commit, on the final working tree. |
| 011 | The calibration round (decision 29): what a fight drinks, filler before a road that does not fit, an objective is the fleet's work, the hours since 16:43 UTC read from the log | done, `f4d4118`. Accepted 2026-11-19 (decision 30). **Engine change, live: Alex restarted the service on 2026-11-19 at about 20:05 UTC** (run `[50ry]`). |
| 012 | The prices round (decisions 30, 31): fight XP and kill seconds against the log, a step's fixed cost, stock is free and the forward model drinks, the node of a `src:` gather, a gated craft in a chain | done, `1d76174`. Accepted 2026-11-20 (decision 32). **Engine change: Alex restarted the service on 2026-11-20 at 07:31:51 UTC** (run `[yewz]`); all five steps re-attached. |
| 013 | The fleet on events (decision 33): who goes to a spawn, an event in the score, events in the forward model; in flight for an `ach:` target | done, `c8266ac`. Accepted 2026-11-20 (decision 34). **Engine change: Alex restarted the service on 2026-11-20 between 09:44 and 09:54 UTC** (run `[wj59]`). |
| 014 | The consumables round (decision 35): potions and food by need, made through the bank and taken by the step that planned them; one price; an event's fights stocked for one spawn; bag stock; what the potion wall is made of | done, `edaaf23`. Accepted 2026-11-20 (decision 40). **Engine change: Alex restarted the service on 2026-11-20 at 23:32:54 UTC** (run `[tdhi]`); all five steps re-attached. |
| 015 | The bank (decision 39): a full bank is answered, not met; outdated gear is recycled; the planner buys an expansion under a price cap; sap is no longer sold from under the recipes; the branch `rework` and the first push; riding along (decision 40): a bag cap on planned food, the food that fits the fight, room for the replay check | done, `e66621e` on `rework`, pushed to `origin/rework`. Accepted 2026-11-21 (decision 42). **Engine change: Alex restarted the service on 2026-11-21 at 08:49:13 UTC** (run `[lxra]`); all five steps re-attached. |
| 016 | The journal (decisions 37, 43): a journal of decisions and step results, the raw log in hourly files, a status file, a daily snapshot of the World, a reader; riding along (decision 42): `planMake` in whole runs, one read of the bank after a 462, `bankCheck` and `tidyStep` on the same verdicts | done, `c8cbd78` on `rework`, pushed to `origin/rework`. Accepted 2026-11-21 (decision 44). **Engine change: Alex restarted the service on 2026-11-21 at 11:43:34 UTC** (run `[0gpn]`); all five steps re-attached. |
| 017 | Keys, tolls and what is spent (decision 45): the nine conditional transitions for the core, the forward model and the runner; a gold budget for fares with a price in the score; tasks coins on an objective's own material; a `spend` record; a standing read of the Grand Exchange into `logs/market/`; riding along (decisions 44, 45): `tidyLeft` with a tidy step in flight, a try around the status, a `pl:` fight step wears its `wear`, an event trip takes what it planned, no kill step for a sliver | done, `b322195` on `rework`, pushed to `origin/rework`. Accepted 2026-11-21 (decision 46). **Engine change: Alex restarted the service on 2026-11-21 at 17:01:00 UTC** (run `qf93`); all five steps re-attached. |
| 018 | The clean-up (decisions 15, 47): the planner is the only writer; the hive, the pins and training loops, the helpers, 🔁, the queue editor, the old Roadmap, the gear coverage view, the standing orders of a character that is off, the item kinds nobody writes, their checks and their stored state are deleted; nothing in the planner's path changes and nothing new is drawn | done, `e68045a` on `rework`, pushed to `origin/rework`. Accepted 2026-11-21 (decision 48). **Engine change: Alex restarted the service on 2026-11-21 at 18:47:56 UTC** (run `k66s`); all five steps re-attached. |
| 019 | The Roadmap as home and the outlook (decision 49): a child process plays the live World to the deadline; the Roadmap tab first (Season, Now, The road, Open achievements, Blocked, Priorities); the knobs first, exclude, weight; `npm run outlook`; a journal record a run | done, `b808b47` on `rework`, pushed to `origin/rework`. Accepted 2026-11-21 (decision 50). **Engine change: Alex restarted the service on 2026-11-21 at 20:59:29 UTC** (run `dxgi`); all five steps re-attached; the first outlook ended at 21:04:31 UTC (180.9 s, 59 on 12-12). The service's child plays 21 days, not the season (a whole run takes 36–38 minutes). |
| 020 | The forward run, exact first, then fast (decisions 50, 51): where a run's seconds and memory go; a solve keyed on what it reads; the new reference line; speed against it; `HORIZON_DAYS` 0 if a season fits ten minutes and 1 GB; riding along: an off character is not played, `waitingOf`'s group for planned consumables | done, `0bd4b6a` on `rework`, pushed to `origin/rework`. Accepted 2026-11-22 (decision 52). **Engine change: Alex restarted the service on 2026-11-22 at 08:39:04 UTC** (run `4zfd`); all five steps re-attached. The run is exact; the season plays in 420 s and 683 MB alone; the road from the 11-21 World expects 78 at the deadline (was 98). |
| 021 | The fight solve, right first, then fast again (decisions 52, 53): where the wider search loses; a search that is a fixpoint, nested in its caps and at the tier of the best set known; the wall at combat 23–26 and the road again; the planner's solves without the worn set; speed against the new reference and the horizon by 020's rule; riding along: a `spend` record for gold; read-only: 020 in play, Third's pauses, the offerings of 11-22 | done, `2db1053` on `rework`, pushed to `origin/rework`. Accepted 2026-11-22 (decision 54). **Engine change: Alex restarted the service on 2026-11-22 at 17:49:00 UTC** (run `0e2f`); all five steps re-attached; the first outlook 318.1 s for 21 days. The solve is right (three guarantees in the gate); the wall was the forward model's stranding, not the solver; 82 from the 11-21 World, 98 from 11-22's; `HORIZON_DAYS` 21 again. |
| 022 | The strategy experiment (decision 55), nothing in the engine changes: what the leaders did (public reads, allowed by Alex); where this fleet's hours go and what play says about the model; what a combat level costs and what gear buys; the policies — the spine to 30 / 35 / 40, the crafters first, both, a rule that sees every gate, a crafter's road paid once, three fighters, consumables free — played by the forward model from `logs/world/2026-11-22.json` to the deadline; what the best leaves open; the recommendation | done, `7524933` on `rework`, pushed to `origin/rework`. Accepted 2026-11-23 (decision 56). **No engine change, no restart.** No policy is built: the order moves −8 to +3 points (`P0s` 100, the spine to 30 103, consumables free 121); 57% of the model's hours make potions the leaders do not drink; about 80 points wait for what the code cannot do. |
| 023 | The repairs (decision 57): the forward model's stranding lifted (022's `P0s`) and proven; one verdict for a fight — a drained stack re-solves, a train loop's drop hunt holds what its set names, an event member's set, kills and take from one stock, no piece booked twice; an offering never gives away an event-only, boss, coin-bought or rare material; the atlas regenerated and the reference pinned (024's baseline); read-only: the potion-free set of report 022 today, piece by piece | done, `7daf5e1` on `rework`, pushed to `origin/rework`. Accepted 2026-11-23 (decision 58). **Engine change: Alex restarted the service on 2026-11-23 at 11:48:03 UTC** (run `0yfi`), before the chat asked; all five steps re-attached; the first outlook 361.6 s, 46 expected by 12-14. The four faults and the task's fight under one verdict, nothing brewed inside an owned fight; an offering keeps 50 codes; the new atlas; **the reference 82** (the repairs 94, the atlas −12: needs held for works that never complete); the replay 92 / 121 / 102 / 84 / 89; the potion-free set out of reach as drawn. |
| 024 | The leaders' base (decision 59): the top 25 accounts and this one read once (≤ 150 public requests), every answer kept under `docs/strategy/024/`, a base and offline tools; the fleets' shapes, levels, gear by band, sustain, where they stand, the pace, the achievements; the leaders' characters through this fleet's simulator and safe-win rule; the verdict and the five largest distances | done, `0f94809` on `rework`, pushed to `origin/rework`. Accepted 2026-11-23 (decision 60). **No engine change, no restart.** 53 requests, 26 accounts; the forecast is right and the safe rule too dark (16 of the leaders' 27 XP fights refused at 98.4% rolled wins); the player's initiative is 100 short; the leaders sustain with a rune and food where this fleet's set drinks free stock; craft-30 weapons from combat 30; this fleet last of 26 in top combat, all five gathering. |
| 025 | The fight round (decision 61): the player's initiative is the API's; a fight is admitted by its rolled win rate (floor 0.75, Alex) and chosen by its expected seconds a win, a loss priced in; a loss is an outcome in the executor, the brake is play against the forecast; the forecast held against play's fights; a potion costs its chain's seconds, stocked or not; the rune in a step's `wear` and bought (≤ 50,000 gold); food by need; the road row by row on 022's harness with the combat levels by day; the atlas and the new reference; the service reads the leaders once a day into `logs/leaders/`; `turning_treasures_to_gold` read | done, `a394ae1` on `rework`, pushed to `origin/rework`. Accepted 2026-11-24 (decision 65). **Engine change: Alex restarted the service on 2026-11-24 at 07:39:15 UTC** (run `13i6`); all five steps re-attached. From the World of 11-22 the road reads 100 (was 82), from 11-23 92 (was 65); the outlook's 21 days take about twenty minutes. |
| 026 | The board watch (Alex, 11-23, written in the Opus chat): a standalone script and a Windows scheduled task read the whole ladder and the first 50 accounts (and those around this one) every two hours into `logs/board/`, gzipped; nothing in the engine | done, `555fd2b` on `rework`, pushed to `origin/rework`. Accepted 2026-11-24 (decision 67). **No engine change, no restart.** 105 requests and 0.49 MB gzipped a read; the scheduled task reads every even UTC hour from 12:00 UTC on 11-24, while Alex is logged on. |
| 026b | The board read whole (decision 79, Alex): the achievement counters between reads with the characters — how a craft is levelled fast and who supplies it, what is fought level by level, the sets by band, the achievements after 39 points, favors / tasks / idle time a day, the three fastest fleets of this size | written 2026-11-25, `tasks/026b-board-reading.md`; **a parallel session beside 028 / 029**, read-only, no commit of its own (the next task's commit takes its files). No engine change, no restart. **Done the same evening, read in the chat (decision 80)**: `docs/strategy/board/whole-1.md`, `tools/whole.mjs`; 029 amended on it before its start. |
| 027 | The roles (decision 66): First and Fifth fighters, Second worker until weaponcrafting 30, Third and Fourth workers with fishing and cooking on Third; `decide` respects the role; each fighter its own set; riding along: the restore potions in the simulator, the golden egg's source; one road against `a394ae1` | done, committed with 027b (`00151c3`); `tasks/027-roles.report.md`. |
| 027b | The roles, finished (decision 68): a fighter with a gear craft forges by need; a fighter with no admitted fight works by today's rule; three roads in one table; commits 027 with it, no stop condition; read-only: the board's offline reader and its first reading (`docs/strategy/board/`) | done, `00151c3` on `rework`, pushed to `origin/rework`; read in the chat on 2026-11-24 and accepted as it stands (Alex; its four decisions stay as built). **Engine change: Alex restarted the service on 2026-11-24 at 13:31:47 UTC** (run `q0c4`); all five steps re-attached. Roles on 93 at the deadline, roles off 93, `a394ae1` 96; the fighters at combat 34 / 33 / 34 on day 7 (`a394ae1`: 27 / 26 / 29), 43 / 45 / 44 on day 28, the workers stay at 24; 20 gathering and craft achievements land more than a week later, three never (master_alchemist, magic_lumberjack, magic_harvester). Open from it: the gather fallback (1,718 h roles on, 3,052 h roles off, `a394ae1` 229) — read in 027c; the model's crafts reach 30 on day 3 where play measured about twelve days, so Second's switch is later in play than on the road. |
| 027c | Gathering tools (Alex, 11-24: the steel tools are to be made, one of each): work (c)'s `NEED_RATIO` can never hold from iron to steel (0.875) — a tool is needed when it pays for itself over the lane's whole known work, one copy a lane holder; read-only: where the fallback hours of 027b's roads come from | done, `9375a24` on `rework`, pushed to `origin/rework`. Accepted 2026-11-24 (decision 70). **Engine change: Alex restarted the service on 2026-11-24 at 16:41:53 UTC** (run `3bd9`); all five steps re-attached. The pickaxe and the axe on day 0.04 of the road (48 coins), the rod never (its score); 45 / 50 / 56 / 91 points, the fighters 50 / 48 / 50 at the deadline, the fallback 526 h; three achievements lost for 1,054 gold of fare; the fallback's two defects found (the NaN score, the sliver rule), not fixed. |
| 027d | Tasks and coins (Alex, 11-24: its own task, after the tools): a fighter always holds a monsters task (kills count whatever the fight is for); a long draw is cancelled when its hours exceed a fresh draw's plus a coin's price (the reward is fixed, the quantity 50–400); of two near-equal fights the task's monster; coins earned on purpose when a needed piece lacks them. Today: tasks are filler only, always the monsters master, cancelled only at a dead end (`compile.ts`, `queue.ts` task-loop). Taken out of the gear road | done, `90597fe` on `rework`, pushed. Read in the chat on 2026-11-25 (decision 72). 43 / 51 / 56 / 101 points on its road; the rod on day 2.45, the gold tools on day 12.69; 275 tasks on purpose, 64 cancels, the bank's coins 192 → 1,163; the coin steps 18.8% of the fighters' hours. `npm run check -- planner` fails on invariant 3 (older: the insurance potion). Restarted with 027e. |
| 027e | Level first (decision 71, Alex): a fighter's order — `config.first`, forging by need, a road's need's kill, the XP pick, today's rule only at a wall or the cap; a worker's first tier is the fighters' road, an objective's needs rank in today's rule; the gear craft ahead of the fighters; the wall at 45 (the sliver fights without the potion, no NaN); read-only: where a fighter's seconds go and what food would change; two roads side by side, the combat levels first | done, `44bb5f1` on `rework`, pushed to `origin/rework`. Read in the chat on 2026-11-25 (decision 72). **Engine change: Alex restarted the service on 2026-11-25 at 09:11:08 UTC** (run `42oo`); all five steps re-attached. The fighters are not higher on day 14 (39/33/39 against 39/34/39); First and Fifth at 50 on day 45 (56, never); 106 points against 97; the fighters' hours: the pick 387, a need's kills 2,037; rest is 52–61% of a win's seconds in play. Invariant 3 still fails. |
| 027f | Fourth's loop (decision 72): the train item deposits and withdraws its gear for ever; the stall counts a level step's own work over restarts | done, `2d1dfa8` on `rework`, pushed to `origin/rework`; accepted (decision 73). **Alex restarted the service on 2026-11-25 at 09:42:41 UTC** (run `0n77`); all five steps re-attached. `toWear`, `LEVEL_STALL_SEC` 60 min; 108/108. Second's train step of 11-24 held the same loop for 5.6 h. |
| 027g | The fighter's seconds (decision 74): a need's kill to a worker where one is admitted; no food is held — a fight eats what the bank holds when eating is faster than resting; the cook cooks the by-products, no fishing for food alone (`FOOD_FISHING`, off); invariant 3 (the take carries its set's potions, the solve reads worn pinned artifacts); read-only: the others' XP an hour by level band. After it: gold kept for the fares before a bank expansion; the fighters at the cap (1,321 h of fallback) | done, `c03bff4` on `rework`, pushed to `origin/rework`. Accepted 2026-11-25 (decision 77). **Engine change: Alex restarted the service on 2026-11-25 at 15:56:46 UTC** (run `ghfm`); all five steps re-attached. A win on the pick 125 s → 67 s; the fighters at 41/40 on day 14 (39/39), 45 on days 18–19 (30–33), then 45–46 to day 42 (the potion a fight); Second at 35 on day 43 (15); 101 points (106); `FOOD_FISHING` off; 110/110; the planner check `102 / 120 / 87 / 89 / 84`. |
| 028 | One page (decision 76, Alex): Roadmap, Fleet and Character become one page — a season strip, a card a hero (levels, gear, the step, its reason in parts with the role's order, the next steps, the last 24 h), the plan in levels (a chart of combat and the gear crafts by day, who supplies whom), the achievements folded below; every manual action and its code deleted. Data only on the service's side: a step's reason in parts, the road's levels and gear by day, the needs line, the 24-hour signal | done, `6867428` on `rework`, pushed to `origin/rework` (decision 81). |
| 029 | The fleet levels the crafts (decision 78, Alex): a gear craft's next level under its target is a parent of supply — the training batch's leaves are first-tier needs, a training's kill is a fighter's before its pick (`TRAIN_HUNT`, on), the train step crafts from the bank and its hunt eats, the model's train step follows the bank; riding along: Fourth's bag block, cooking to Fourth, food up to half a bag, Second stays a worker; read-only: the weapon and armour the fighters wear by day, where they wait | done, `2d3f66e` on `rework`, pushed to `origin/rework` (decision 81). **Alex restarted the service on 2026-11-26 at 07:25:54 UTC** (run `udbv`). |
| 030 | Weapons before potions: `GEAR_FIRST` — gear work, a training and their leaves in the first half of a worker's tier (1), consumables and tools in the second; the outlook's kill at 90 minutes | done, `d2fd93c` on `rework`, pushed to `origin/rework` (decision 81). **Alex restarted the service on 2026-11-26 at 11:23:40 UTC** (run `szzd`). `GEAR_FIRST` = `all`; no level-35 weapon on any road (its decision 2, left). |
| 031 | No potions, a kitchen (Alex, 11-26): `POTIONS` off — no potion is a need, the stock is drunk; `KITCHEN` — Third cooks and fishes, alchemy nobody's lane, the bank's raw food cooked while a fighter rests, the kitchen's levels | done, `fd8b44c` on `rework`, pushed to `origin/rework`; read on 2026-11-27 (decision 82). **Alex restarted the service on 2026-11-27 at 07:55:08 UTC** (run `tmek`). `POTIONS` off, `KITCHEN` off by the task's rule. |
| 031b | The kitchen is on (decision 82): `KITCHEN = true`, the short gate, commit and push, the planner check after; read-only: the kitchen's first day on the 11-27 World, what the replay's rows B, E, G lost | done, `0a7421b` and `fd3a9cb` (`031b: report`) on `rework`, pushed to `origin/rework`; read on 2026-11-27 (decision 85). **Alex restarted the service on 2026-11-27 at 11:50:00 UTC** (run `szqp`). 117/117; the replay `87 / 95 / 91 / 74 / 58`. |
| 032 | The market, carefully (decision 83, Alex): a need's shortfall may be bought on the Grand Exchange — it pays in hours at `goldPerHour` (at most half the own chain), the ask within 1.25 × the 7-day trades' median, 10,000 gold a purchase and 25,000 a day, the order read again at the counter, a `spend` record; the live World carries the orders, the forward model none; read-only: the first shopping list, pieces the plan does not ask for, the bids, the Diamond; riding along (decision 84): a cooldown waited by the echo, not by the local clock | done, `d702672` on `rework`, pushed to `origin/rework`; accepted 2026-11-27 (decision 87). 121/121; the first list 5,356 gold for about 182 h of chains. **Engine change: Alex restarted the service on 2026-11-27 at 13:45:17 UTC** (run `1cxk`, one restart with 032b). |
| 032b | A boss is a source of its drops, the market the other one (decision 86, Alex): a boss a character is admitted against alone is a source like any monster, so the slime shield (6 king slimeballs) is a candidate and a need; the market beside it by 032's rules; read-only: the neighbours' kit at 30–41 against today's plan, the King Slime's hours against the market, the cheapest set that admits the Death Knight, the other bosses | done, `d5fe240` and `122a769` (`032b: report`) on `rework`, pushed to `origin/rework`; accepted 2026-11-27 (decision 87). 122/122; the King Slime is no source potion-free, the slimeballs are bought (14 for 3,822). **Engine change: Alex restarted the service on 2026-11-27 at 13:45:17 UTC** (run `1cxk`). |
| 032c | What the fleet cannot make is bought (decision 87): a wearable on sale with no recipe or chain in reach is a bought candidate — fair by trades, inside the purse, a need by today's rule, at most two a slot (the perfect bows: +66–74% XP for the fighters); with no chain to compare a purchase needs a reference from at least 3 trades; riding along: `QUEUE_KINDS` gets `claim` and `expand`; read-only: the fighters' weapons before and after, three days with the bows, the Death Knight with the market counted, the kills that rest on the bank's potions | done, `05e15c4` on `rework`, pushed to `origin/rework`; accepted 2026-11-27 (decision 88). 125/125; the first tick 13,415 gold (a Perfect Bow for Fifth, two Death Knight Swords). **Engine change: Alex restarted the service on 2026-11-27 at 14:40:44 UTC** (run `wi4r`). |
| 033 | A fighter fights for XP (decision 88): `TRAIN_HUNT` off — a training's kill is a worker's where one is admitted (027g's rule); no fighter's step for coins on a task whose monster gives it no XP; a worker's fight step leaves the fighters' pick weapons in the bank; read-only: three days of road before and after, and with the market's weapons banked | written 2026-11-27, `tasks/033-fighters-fight.md`; done: `033: a fighter fights for XP` on `rework`, pushed to `origin/rework` (126 checks ok); read and accepted on 2026-11-27 (decision 89). **Engine change: Alex restarted on 2026-11-27 at 16:06:30 UTC** (run `zft3`). In play a fighter still took a training's kill (the King Slime, 16:15:08): 033b. |
| 033b | A fighter takes no training's kill (decision 89; the plan's section 6): the fighter's (3) is for a need of its own road only; with no worker admitted a training's leaf has no hunter of ours — the market by 032's rules, else the training's next recipe, else it waits; the filter only if the rest is more than the existing "no source of ours" path | done, `3188f48` on `rework`, pushed to `origin/rework` (after `a94fe2b` `Rework notes`); 126/126; read and accepted on 2026-11-27. Only the filter is built: a `train:` leaf is out of a fighter's (3). **Left for the engine's task**: `train.ts supplierSec` still prices a training's kill at the quickest admitted fighter (the training stays on Skull Amulet and waits — jewelrycrafting stands at 26), and the market's rule 2 still compares the gold with the fighters' kill hours (a fair ask refused). Its decisions: "its own road" stays either fighter's piece; rule (5) unchanged. **Engine change: Alex restarted on 2026-11-27 at 16:50:27 UTC** (run `wa8q`), before the chat asked; both fighters' running King Slime steps were re-attached, so the new rule decides from their end on (First's about 17:45 UTC) — **to check in the journal: no "fighter, a training's kill" after that**. For the list (seen in the journal, not acted on): Second hunts the Imp for obsidian, "2967 actions short for Conjurer Skirt for Fifth … chain ~172 h". |
| 034 | The board, seen (Alex, 11-27): `scripts/board/derive.mjs` — a compact dataset from the raw reads, a read a file, `summary.json` for the chat; a page built into `logs/board/view/` (everyone; an account over time with an activity ribbon and the set over time; a level; two accounts side by side), opened from `file://` with no network; read-only: the season plan's numbered claims against the whole data, and at most ten things it does not say | done 2026-11-27 in a second session (no git writes; its files are committed by 035); read and accepted. `npm run board:view` = `scripts/board/derive.mjs` + `view/build.mjs`: 41 reads in 2.5 s, 26 KB a read, about 19 MB after 60 days; `run.vbs` rebuilds the page after each read (first real run 18:00 UTC, not watched); `verify.mjs`: 9,965 character-reads, 0 mismatches. C.1: 26 lines of the plan, 7 differ (worked into the plan). C.2: ShadyBliss fastest; our fighters never stood at the imp; tasks 11.6 a day the median against our 1.4; the fastest quarter at 28–32 in level 15–20 armour with wisdom; rosenblood at 48–50; 22% of the intervals show no monster. **No restart.** |
| 035 | A fighter never takes a fight that gives it no XP (the plan's section 6): a guard on the outcome at the one place a fighter's step is chosen, whatever asked for the kill; no exception; the three leaks of 11-27 as checks; the first three steps of each fighter on the live state; commits 034's files as `034: the board, seen` | done, `cc1a3a9` on `rework`, pushed to `origin/rework` (after `Rework notes` and `e8b2217` `034: the board, seen`); 126/126; read and accepted on 2026-11-27. The guard is `decide.ts noXp`, used once in the fighter's branch: while the fighter has an XP pick, rules (1) and (3) skip a kill at 0 XP; rule (5) unchanged. `check-fighters` cases 6–8 replay the three leaks. Its forecast on the live state of 18:15: First the Death Knight, the Owlbear, then the Imp for its own Conjurer Skirt; Fifth the Death Knight three times. **Engine change: Alex restarted on 2026-11-27 at 18:28:14 UTC** (run `wjw2`); First's Cyclops step and Fifth's King Slime step (#2, about 50 kills left) were re-attached, so **the guard is seen in play only from Fifth's next decision (about 19:15 UTC): to check in the journal — no fighter's `step` with "0 combat XP a kill" after the boot.** 033b's two leftovers stay (036 B). |
| 036 | The engine follows the stage (decision 89; Alex accepted `docs/season-plan.md` on 11-27): `stage.json` — the plan's stages as data, the current one the first whose `fighters` level some fighter has not reached — narrows the crafts' targets, the fighters' pieces, the achievements chased and the gathering lanes' levels; with no stage everything as today; a training priced at a worker's kill, else the fair ask, else its next recipe, and the market's rule 2 void with no hunter of ours (033b's leftovers); a Stage card, `status.json`, the file re-read on change without a restart; read-only: the file against the catalog, achievements half done that stage 1 leaves out, the chains of stage 2's pieces, what the stage drops; one three-day road | done, `fd7499e` on `rework`, pushed to `origin/rework`; 127/127 (495 s); read and accepted on 2026-11-27. Built: A.1–A.3, B, C; **A.4 built nothing** (a worker's free hours already go to its lane's best node; a worker rule `stage` was measured and removed). `src/plan/planner/stage.ts`, `src/state/stage.ts`, the Stage card under Season, `status.json` `stage`, a `stage` journal record; the file is read once the catalog is ready and on change. Its three-day road from 18:55 with the stage: fighters 36 / 36 on day 1 (+126k, +118k), 39 / 38, 41 / 40; crafts 31 30 28; fishing 29, mining 38, woodcutting 38; 50 points (no stage: 41 / 41, 31 32 30, fishing 22, 53 points). **What it showed, and what the chat did in `stage.json` the same evening**: the mining and woodcutting tools (steel axe, steel pickaxe) fell with the unlisted achievements whose gates they paid over — the professional_ and master_ gathering achievements are now listed in stages 1 and 2 as the lanes' far gates; `lich_please` is behind a `group` gate the engine cannot take — taken off stage 2. **For the next batch (not acted on)**: `pieces` filters and does not order — the slime shield (0.1 h of chain, 3 wool) saves 3–6% a win, under gear-by-need's 15%, so it is not made; a stage's training carries no points and comes in the worker's tier (3), after the coins for Third's steel fishing rod; `carnivore` (67%) and `gourmet_chef` (51%) are `use` objectives nobody works; group fights. **Engine change: Alex restarted on 2026-11-27 at 19:29:53 UTC** (run `xukt`); the journal's `stage` record "1: fighters to 35" at 19:29:54, the Stage card shows the chat's file (the professional_ and master_ achievements listed, `stage.json` read 19:29Z), The Reaper 590 / 750 (540 at 18:55: First's Death Knight pick). Fifth's King Slime step (#2, since 17:38) was re-attached once more. **To check on 11-28**: each fighter's combat XP of the day against 30–60k; no fighter's `step` with "0 combat XP a kill" after 19:30 UTC; the steel axe and pickaxe asked again; no craft trained past 30. In play on 035 so far: First's first decision by the new code (18:35) is the XP pick, the Death Knight at 1.45 XP/s; Fifth's re-attached King Slime step had not ended. |
| 037 | A listed piece is made when it pays for itself; a craft's seconds as they are (Alex, 11-27: "six minutes of work is nothing — such things are to be made"): for a piece on the stage's list works (a) and (b) take the tools' rule `G ≤ H0 − H1` in place of `NEED_RATIO` 0.85 (task 009's number: a piece that saves under 15% could never be a need); read-only then built if it is one place: a craft is estimated at 5 s and measured at 13–21 (planks, steel bars) | done, `0a38c06` on `rework`, pushed to `origin/rework`; 127/127 (554 s); read and accepted on 2026-11-27. **A built** (`gear.ts ratioOf`: with a stage's `pieces`, works (a) and (b) test `G ≤ H0 − H1`; `check-stage` case 10). **The shield is still not asked on the live state**: under stage 1 a fighter had no work (a) at all — no listed achievement stood behind a combat gate — and over The Reaper's 116 kills the shield saves 3.9 min against its 5.8 min chain. **The chat's answer, in data**: `grand_master` (combat 50) is listed in stages 1 and 2 as the fighters' far gate (it also gives a training its points, 036's decision 1); over First's 13 h to 35 the shield saves about 45 min. **B built nothing**: 5 s a unit is the game's rule (4.45–4.5 measured with the altar doll); the seconds go to the walks — a bag makes about 14 bars or planks and the step walks bank ↔ workshop once a bagful (the planks of 16:40: plan 532 s = 78 × 5 + 142, ran 1,022 s = craft 348 + walk 600 + bank 51 + wait 84), where `stepSec` counts one round trip a step. **For the next batch**: price a craft step's walks once a bagful; stage 2 lists the gold shield, beside which the slime shield is no candidate from 31 up. **Engine change: Alex restarted on 2026-11-27 at 20:40:11 UTC** (run `qk2r`, on `0a38c06`); nothing more is run that night. **The morning check of 11-28, all on run `qk2r`**: each fighter's combat XP since the boot against 30–60k a day and their levels; no fighter's `step` with "0 combat XP a kill"; the slime shield asked and made; the steel axe and pickaxe asked; no craft trained past 30; `wait` ÷ actions by hour of uptime (flat near 0.5 s closes the timers question). In play on 036 since 19:30: Fifth's first decision after the King Slime (19:47) is the XP pick, the Death Knight — 33 kills, 2,838 XP in 1,455 s; First the Death Knight too; Second and Fourth on monster tasks for the coins of Second's steel axe (the tools are asked again); Third cooked 702 apple pies for First, then fishes to 30. |
| 038 | The fighters fight fed (the morning check of 11-28): food is the fighters' first need — short of a fighter's burn over the kitchen's own horizon, the kitchen asks a worker for raw of the food with the most healing a worker-second (rat meat 400 from the Rat, apple pie 320, bass 300, trout 225), ahead of a training and of the tools' coins; both fighters fed by their burn; a fight step's seconds a win count the rest it will take with the food it is sent with; read-only: the ceiling had the fighters never rested unfed, and the food bill in worker-hours | done, `8d8d9ec` on `rework`, pushed to `origin/rework`; 128/128 (202 s); read and accepted on 2026-11-28. Built A.1–A.3 and B (`consumables.ts fedNeed`, `foodShare`, `fedPlan`; the worker's rule `fed` after the market and the cook; a fighter's kill priced by the model, not by the shared measured mean). **It corrects the chat's morning reading**: the bank was not short — 2,055k HP (445 cooked trout and raw for Third: 2,789 trout, 1,417 wolf meat, 1,720 shrimp, 571 milk), so the kitchen asks for no raw today; what failed was the cooking in time, the split (all "for First") and a pick blind to food. **Rat meat is the worst food a worker-second** (a worker takes about 100 s a Rat: 201 s a unit), trout the best now (35 s a unit, 5.8 HP a worker-second), bass 7 HP at fishing 30. **Food cannot replace rest**: both fighters at the no-rest ceiling burn 3.2M HP a day = 137 worker-hours of trout against the 72 three workers have. C.1 the ceiling (XP an hour, fight and eat seconds only, against as run): First the Death Knight 13,222 / 8,298, the Owlbear 11,014 / 6,562; Fifth 9,007 / 2,868 and 9,330 / 3,721. On the live state of 09:46: First the Owlbear ×35 with 84 trout (68 s a win); **Fifth moves to the Imp** ×68 with 82 trout (76 s) — on `0a38c06` it was the Owlbear ×18 at 95 s; Third cooks 1,080 trout when Fifth's step is short. Its one-day road: First +89.6k resting 23% (before: +100.6k promised, 41% rest, 27.2 h in a 24.2 h day), Fifth +95.9k resting 19% (before +81.5k, 44%). Its decisions, settled by the chat: no cap on the workers' time for food (the ask is the 3-hour shortfall only); no second fisher now; the model's price for a fighter's kill stays. **Engine change: Alex restarted on 2026-11-28 at 10:50:43 UTC** (run `he4i`); all five steps re-attached, First 36, Fifth 33. **To check in play**: a fighter's `step` names its share ("with N Cooked Trout"); Fifth's rest share against the night's 50–65%; Fifth at the Imp. Second as the third fighter: asked of Alex on 11-28 (the chat's advice: hold until the fighters are 40 and group fights exist; a fighter trains no craft, so weaponcrafting would stand at 30). |
| 039 | A boss fought by two or three (the plan's section 8, package 1; Alex, 11-28: "we need a third fighter for the group fights — Second's plan lies in the plan with the group fights"): read first the rules of a group fight (the public docs, old logs); the solver and the verdict for a party of one to three; **the table** — the lich, the goblin priestess, rosenblood, the duskworm against the pair and the trio at today's levels and at 35, 40, 45, and the lowest level of Second at which the trio passes where the pair does not; the party's step (food shares, the tile and its key, the leader fights with `participants`, each echo, a loss ends it for all); read-only: what flips when Second becomes a fighter (its lanes, a fighter keeping its craft in batches), what `stage.json` should list | done, `be6a919` on `rework`, pushed to `origin/rework`; 129/129 (211 s); read and accepted on 2026-11-28. **Built A and B** (`src/sim/combat.ts simulateParty`, `monte.ts partyRate`, `planner/party.ts`, `scripts/party.mts`, `check-party`); **C, the step, is left: 039b**. Nothing decides with a party yet, so **no restart is needed for it**. **The rules read** (the public docs, the two King Slime group fights of 11-11 in `logs/dev.log`): every actor's action is a turn of the 100; the boss strikes the highest threat 90% of the time, the lowest HP 10%; its effects count its own turns; XP by the party's average level; one cooldown for all; a loss returns to the spawn; the lich at (9, 8) underground, a key a character an entry — the bank holds 267. Unread: a member that falls in a won fight; whether each member rolls the drops (life_lover: 400 trio wins or 1,200); "lowest HP" now or max. **The table** (First 36, Fifth 34, Second 29, the floor 75%): the pair wins no boss at any level to 45; the lich — the trio at 40 100% (67 turns, 3 trout a win), and already First 36 + Fifth 34 + Second at combat 30 (99%) once the party's pieces exist: 2 greater dreadful staffs, 2 conjurer cloaks, 2 flying boots, an obsidian helmet, 4 emerald rings (all level 30 at craft 30, none in the bank; stage 2's list held them back); the goblin priestess — the trio at 45, 81% (the tank falls in 78% of the wins); rosenblood and the duskworm 0% to 45. D.1: as a fighter Second keeps weaponcrafting but trains it only if the training takes a fighter holder and the fighter's order gets "a batch from the bank". **The chat's answers to its four decisions**: Second becomes a fighter now, with that rule (039b); the lich's five pieces and `lich_please` / `life_lover` are listed in stages 1 and 2 of `stage.json` (done 11-28); no rehearsal at the King Slime — the lich's first fights are journalled to settle the unread rules; the party's solver stays as built. |
| 039b | The party's step, and Second as the third fighter (039's C and D.1): Second's role fighter; a fighter that holds a gear craft trains it as a whole batch from the bank; the party's missing listed pieces are needs of their own; the step (food shares, a key a member, the leader fights with `participants`, each echo, a loss ends it for all); the first kill as soon as the party passes, then only while the boss is every member's XP pick; a `party` record a fight; a two-day road | done, `d412c0a` on `rework`, pushed to `origin/rework` (after `Rework notes` and `040: gold, read-only`); 131/131 (226 s); read and accepted on 2026-11-28. **Built A** (Second a fighter; a fighter that holds a gear craft trains it only in whole batches from the bank — rule `train`, the train item's `bank`) **and B** (the party's pieces as needs: `gear.ts` work (d), `party.ts smallestParty`). **C, the step, is left: 039c.** **C.2's numbers — the lich is the best XP the three can have**: an hour there gives First 12,449 against 3,625 at its own pick, Fifth 13,783 against 5,134, Second 13,783 against 5,546 (99%, 67 turns, a cycle of 184 s); 24 life crystal shards are 20 h at a roll a member, 61 h at one roll a win. On the live state of 14:04 nothing was asked for the party: stage 1 listed the lich's five but not conjurer_skirt, gold_shield, gold_helm, greater_dreadful_amulet — **the chat added the four to stage 1 of `stage.json` on 11-28** (then 18 pieces are asked, cheapest chain first: 3 gold shields, 2 gold helms, 2 flying boots at 0.02 h, 3 amulets 0.03 h, 2 staffs 1.65 h, a helmet, a cloak and 2 skirts 4.6 h, 4 emerald rings 9.7 h; the party passes 100% from Second at 30). The stage reads every fighter, so stage 1 holds until Second is 35 too (day 2 of its road): kept. Its two-day road as committed: First 36 → 37 → 39, Fifth 34 → 35 → 37, Second 29 → 30 → 35; the lich waits for a group. **Engine change: Alex restarted on 2026-11-28 at 14:28:37 UTC** (run `21vz`): Second is a fighter in play, Fourth holds woodcutting. Note: a second planning chat (gold, report 040) wrote `tasks/041-gold-in.md` and the top-level `sell` / `cut` of `stage.json` — this chat edits only `stages` there, by targeted edits. |
| 039c | The party's step (039's C): the smallest party of fighters that passes a listed boss wears the solver's sets, takes food shares and a key a member, the leader fights with `participants`, each echo is taken, a loss or a missing member ends it for all; the first kill at once, then only while the boss is every member's XP pick; a `party` record a fight to settle the unread rules; a two-day road with the hour the lich first falls | done, `8953554` on `rework`, pushed to `origin/rework`; 134/134 (226 s); read and accepted on 2026-11-28. **Built**: the party's step (`party.ts partyChoice`, the rule `party`, `queue.ts runParty`, `planner.ts joinParty`; the leader fights with `participants`, every echo folded, a loss or a missing member ends it for all, a `party` record a fight; the forward model plays parties). **Its road: the lich never falls**, for three reasons — the trio wins only with 13–15 Greater Health Potions a win (alchemy 40; ours 37, potions off; the bank holds 50); its 18 pieces come too late (the tools' coins outrank them, they are scored by points alone); and past an average level of 40 (about 12-01) the lich pays no XP and 035's guard keeps the party off. With pieces and 2,000 potions ready the party would make +79k each in 9 h and stop itself on 11-29: about a level each. **The chat's reading**: the lich as XP is a window nearly shut; the capability is for the priestess (XP to an average of 44) and rosenblood (to the cap). **And the board's parties wear what ours do not** (the chat's check of all reads to 11-28): a healing_aura_rune on a member of nearly every party (all allies +10% HP every 2 turns; 25,000 gold), potions in 58 of 199 character-reads at a boss (health splash, element boosts, greater health), three on the tile in 42 of 52 reads — so the morning's "nothing lost in the rune and the utility slots" holds for farming alone, not for a party. **Engine change: a restart follows** (the step runs only once a party passes; nothing changes in play before). |
| 042 | The party fights for XP: its kit and its score (039c's decisions 1–3, the board's kit): the simulator plays the party's runes and potions (healing aura, splash, boosts, shell); the solver may give a member a rune a merchant sells and a potion the fleet can brew — potions allowed for a party, off alone; the kit (pieces, runes, potions) is a need scored by the XP the party brings, not by points alone; the best boss the party passes; **the table** — lich, priestess, rosenblood for the trio at today's levels and 36 … 46: win rate, XP an hour a member against its own pick, the kit and what is missing; a three-day road | done in part, `09d425d` on `rework` (on top of 041's `fed9a7c`), pushed; 136/136 (242 s); read and accepted on 2026-11-28. **Built A** (the party fight plays `healing_aura`, `splash_restore`, `shell`; the solver offers the runes sold for gold and the potions brewable or banked) **and D, the table** (`scripts/party-kit.mts`). **Left: B (the kit as needs scored by XP), C (which boss), E (alchemy as a lane).** Play changes nothing. **The XP rule**: a party's average level, rounded down; ×0.7 at 6–10 above the boss, nothing past 10 — so the lich pays to an average of 40 (12-01), the priestess to 45, rosenblood to the cap. **The table** (alone: First 3.7k, Fifth 4.5k, Second 3.3k XP an hour): now 0% everywhere (Second at 29 cannot wear level 30); all at 36 — the lich 100%, 11.1–11.9k each, 5.2 splash potions a win; the priestess 100%, 13.7–14.7k, 16.6 splash a win; rosenblood 80% on 14 greater health potions a win, which nobody brews; at 40 the priestess 12.6–13.1k; at 42–44 8.7–9.2k. **The price**: two healing aura runes (50,000 gold); stage 2's level-30 set for all three, **200–260 worker-hours on one bill** (039b's hours a piece counted the bank's stock once for every piece); potions — a lich win is 0.13–0.30 h of a brewer, a priestess win 0.9 h, so a party hour takes 3–7 brewer-hours at the lich and about 15 at the priestess; the bank's 358 splash potions are 2.8 h at the lich. **The chat's reading and its answers to the four decisions**: for our fleet now the party costs more than it gives (about 460 worker-hours and 50,000 gold for some +190k XP, where a fighter alone makes 4k an hour for nothing) — the board's parties stand 8–10 levels over their boss in level-40 gear with alchemists at 40–50. So: no lich (its set cannot be ready before 12-01) — `lich_please` and `life_lover` taken off stages 1 and 2 of `stage.json` again (the pieces stay listed for a fight alone); no runes bought yet; `take_her_down` not listed yet; no live party fight yet. The party returns for rosenblood at 45–50 and for the bosses' 43 points at the cap, once alchemy is 40 and over and the crafts make level-40 gear. **Next: alchemy as a lane to 40 (042's E) with package 7; B and C wait.** Asked of Alex: whether Second goes back to a worker until then (worker-hours are the scarce thing; a low member can be carried at a boss later). **Engine change: a restart follows** (041 and 039c are in the same build). |
| 040 | Gold: where it comes from, where it goes, and what fills the bank (Alex, 11-28: the bank has little room and the expansion costs a lot; the bank will have to be cleaned; the ways gold is earned have to be found — "a task of its own, and a new chat"): read-only — our income and spending a day since 11-21; the ways to earn ranked in gold an hour (a kill's gold, what a merchant buys, what the market's bids take, a craft sold, tasks) with the three that cost the plan least; what the board's pocket gold shows; the bank slot by slot, what nothing asks for and how it could leave; the plan's bill (backpacks for the crafters first, burn runes at 40, an expansion, the purse) | written 2026-11-28, `tasks/040-gold.md`; **a second Claude Code session, beside 039: no git writes, nothing under `src/`, no restart**. **Its report is read in a new chat** (the plan's section 8, package 8). |
| — | **What the fleet wears and carries, checked against the board on 11-28** (Alex asked after the perfect pearl, then for the rest): planned nowhere — the perfect pearl (one affordable today), a bag (ours wear none: a satchel for all, backpacks for the crafters first by Alex's word), teleport potions (the engine does not know them); behind but nothing to build — gold tools ask character level 30, so a worker's combat is worth 30 and 40; nothing lost in the rune, the utility slots, the tasks. All in the plan's section 8, package 7, the task after 039. | |
| — | **The engine's road, written into `docs/season-plan.md` section 8 on 11-28** (Alex asked what is left to work on): 1 group fights and the third fighter (43 points behind bosses and their drops), 2 the counters that ask only time (500 favors, 1,000 tasks, 2,500 recycles: 13 points, calendar-bound), 3 the crafts in batches (stage 3), 4 gathering and better food, 5 the island, the layers and `use` (stages 4–5), 6 stage 5 written, 7 one batch of small things. The Lab is dropped (`stage.json` and the board's page do its job); the service's own checkout, the merge to main and the clean-up of idle rules are parked. | |
| — | **The morning check of 11-28 (run `qk2r`, 11.7 h up, no restart)**: First 31 → 35, 77,771 combat XP (159k a day); Fifth 31 → 33, 40,525 (83k a day); no fighter's step at 0 XP; the_reaper (+3) and ecologist (+1) done, **46 points**; both slime shields made and worn (Fourth hunted the wool, the slimeballs bought); weaponcrafting 30 (02:56) and held, jewelrycrafting 26 → 29, gearcrafting 30; the steel pickaxe's and the fishing rod's coins earned by monster tasks (three tasks turned in); First 0.7 h at the demon event with a gold sword. **`wait` ÷ actions by hour of uptime: 0.41–0.47 s in each of the twelve hours — the timers question is closed, no scheduled restart.** **What stood out**: Fifth rests 50–65% of its fight time and First 30–36% — the kitchen cooks only what raw the bank holds (702 apple pies and 1,080 trout, both for First), nobody is sent for raw, Third fished 1.4 h while about 20 worker-hours went to jewelrycrafting's materials: 038. Also seen, not acted on: 28 losses of Fifth at the Owlbear (forecast 85–93%, 3.2–3.7 trout a kill); a tool's coins cost about 3 a monsters task of an hour, 53–57 short a tool; weaponcrafting is 30, so by Alex's word of 11-23 Second is due to become the third fighter — held until the food is settled. | |
| — | **The clock, checked on 11-27 evening (Alex: are the timings back to normal; is it the JS timers; restart every few hours?)**: `wait` ÷ actions by hour of 11-27 — 1.38 at 00 h climbing to 2.11 at 11 h, **0.46 at 12 h** (the resync of 11:41, nine minutes before the restart of 11:50; the gather's interval fell with the resync) and 0.43–0.55 in every hour since, on 032's part E from 13:45. By uptime it does not climb (the run of 14:40: 0.53, 0.49; of 16:50: 0.56, 0.43). **One run stands out: `zft3`, 16:06–16:50, 1.99 s an action** in its first hour, in stretches (ash gathers 2.5–2.8 s, steps between them 0.49) — not the uptime, not the clock's drift; unexplained (two Claude Code sessions were running, 033b's gate and 034; or the game's API). No run since the fix is longer than 1.6 h, so the night of 11-27/28 is the first long one: **to check on 11-28 — `wait` ÷ actions by hour of uptime of run `xukt`; flat near 0.5 closes it, a climb makes a scheduled restart worth it.** | |
| 030… | **Renumbered on 11-25 (decision 78): the crafts are 029, the gear road 030, group bosses 031.** Before that, on 11-25 (decision 76): one page is 028, the gear road 029, group bosses 030. Before that, renumbered on 11-24: the roles are 027, the gear road 028, group bosses 029. As it stood before — 026 the roles (decisions 63, 64, Alex): First and Fifth fighters for good, Second at weaponcrafting 30, Third and Fourth — and Second until then — a lane and a craft each, the crafts to 30; the yardstick 33 → 41 points in four days; the details on the model (decision 62); the leaders' and neighbours' read every four hours if 025 did not take it. 027 the gear road — a look above a fighter's level, the set for the fleet, the gear crafts and their levels, tasks coins on purpose, a task for the monster that is farmed; 028 group boss fights, King Slime first (24 of the 25 leaders have it). Waiting besides: the needs that pay (decision 58: a need only for a work that completes); the leaders' days read on about 11-30. As it stood before report 023 — the gear road (decision 56): the planner aims at the set that needs no potions for the whole fleet, tasks coins earned on purpose, the healing rune bought and worn by the plan (Alex: up to 50,000 gold if it pays), the crafting level's price as measured; first on 022's harness, then built. Then: group boss fights (with decision 48's parked cuts), `use` objectives, the layers; the offerings round (the cheapest completable bracket, one hunter for the fleet); the Lab (decision 36). When it fits: the service's own checkout (decision 47); the market analysis | |
| 041, 043–055 | not entered in this table: each has its task file and its report in `tasks/` | — |
| 056 | `CLAUDE.md` is the rules and the map (Alex, 11-30: Claude Code warned that the file was over its limit — 203,329 characters, every task had added its paragraph): `CLAUDE.md` written anew, 8,767 characters in 112 lines; six rule files with `paths:` in `.claude/rules/`; the reference in `docs/arch/`, 23 files of at most 30,000 characters, stating the present and checked against the code (29 stale places of the old text corrected); a ledger of every paragraph of the old file (`tasks/056-claude-md.ledger.md`); `scripts/check-docs.mts` holds the budgets and every file name and symbol the three tiers name | done, two commits on `rework` (the second `554eceb`), pushed to `origin/rework`; read on 2026-11-30; 159 checks ok. No engine change, no restart. |
| 057 | Small repairs from 056's reading: a failed read of `/my/bank/items` at a sync keeps the known bank (it emptied it: a hero then decided on an empty bank); a 598 at the altar reaches the runner's own answer (look again, twice in a row skip) instead of a pause; `ORDER.fighter` lists `market` before `party`, as `rank` takes them; stale comments, two functions nobody called, the Bank tab's footer; `docs/strategy/024/tools/model.mts` repaired; `.gitignore`: `docs/ideas/` (Alex's pictures) | done, commit `057: small repairs` on `554eceb`, pushed to `origin/rework`; read on 2026-11-30; 161 checks ok. **Engine change: Alex was told to restart the service on 2026-11-30**; the next planning chat asks whether it happened. Left for the next task that opens those files: the Items tab's footer ("by hand", `src/ui/TableTabs.tsx`) and the head of `stage.ts` (`gathering` "nothing"). |

## Open questions
- **What shape should the fleet have?** Settled (decisions 63, 64): First and Fifth fight; Second wood and
  weapons until weaponcrafting 30, then the third fighter; Third alchemy and gear, Fourth mining and jewelry.
  Fishing and cooking go to Third, woodcutting to Fourth once Second fights (decision 66). Built as 027.
  **Moved by decision 78 (task 029): Second stays a worker (wood and weapons), two fighters; cooking is Fourth's.**
- **Does the fleet move as the leaders did at its stage?** Decision 64: they went from 33 points to 41 in a
  median of 3.7 days and to 50 in 6.5. Held against play from 025's restart; the four-hourly read shows what
  the reference fleets do meanwhile.
- **Can the model's win rate be trusted at 75%?** Alex takes fights at 75–80% (decision 61). The rate is this
  fleet's simulator with crits rolled; play has never been held against it, and decision 28 counted 44 of 159
  predicted wins lost at the skeleton. Task 025 reads every recorded fight against the forecast (settled
  point 3) and brakes a step whose losses contradict it; from its restart on the journal's `loss` records and
  a fight step's wins and losses answer it day by day.
- **Does the fleet level once a fight costs what it costs?** No policy says "level first" (decision 56); the
  price of a level falls with the rule, the potion's true price, the rune and food. Task 025 reports the five
  combat levels by day on the new road; below 30 on day 14 means the score itself (`levelCand`, the filler)
  has to be looked at in 026.
- **What do the leaders do over a week?** From 025's restart the service reads the first 25 accounts daily
  at 12:22 UTC into `logs/leaders/`; the chat prints the days' tables on about 11-30: the pace by band, who
  loses fights, what changes in the sets, how the points come.
- **Can the fleet fight without potions, as the leaders do?** Decision 56: the model says yes up to combat 40
  with nine pieces at craft 30 (event materials, tasks coins); nobody has built the way there. Report 023,
  section 5, says where each piece stands today; 024 plays the gear road on 022's harness. Open inside it: what
  a crafting level really costs once the bank's stock is gone (measured 5.7–8.4 times the model from scratch,
  0.3–0.6 of it from stock), whether the healing rune pays once the plan wears it (022's `R` only put five in
  the bank: 97), whether the forecast overdrinks on 40+ sets (the vampire steps drank 0.94 of plan, the bandit
  camp trips 2.68 times). **Report 023 (decision 58): not as 022 drew it** — five of the nine pieces wait for
  the owlbear, the cyclops and the portal demon; reachable are four 26–29 pieces at craft 25 and four 30–40
  pieces at craft 30 (obsidian 553 fleet-hours, the crafters 819–893 h by play's measure). How many potions
  that half saves is not known: 024's harness.
- **Is silver (158) in reach at all?** Decision 56: not by any order of today's work (98–103; 121 with
  consumables free). It asks the gear road and at least 37 of about 67 points behind group bosses (11–30),
  other layers (27–45) and `use` (10). Bronze (105) is the realistic aim until 024 and 025 are played. Since
  report 023 the honest reference is 82 (decision 58), below bronze; 94 once the needs stop paying for works
  that never complete is the chat's expectation, not a measurement.
- **Would gold buy the season's potions?** Answered by 022 (decision 56): no — the potions are not on sale, the
  ingredients' bill is 1.6–1.9 million gold against a bank of 146,000, and 37,000 algae bought cost points in
  the model. Nothing is spent on consumables. Runes: Alex allows up to 50,000 gold if 024 shows they pay.
- **Does the one-verdict rule hold in play?** The restart is confirmed (decision 58: run `0yfi`, 11:48:03 UTC
  on 11-23, `7daf5e1`; the first outlook expects 46 by 12-14, the reference has 47 on its day 21). Still to
  read, after 00:05 UTC on 11-24: no offering withdraws a lizard eye or skin or another code of the list; how
  many combat offerings complete now that nothing is brewed inside them; no `lvl:` step pauses "not a safe
  win" (the block on `lvl:gearcrafting:25` lifts at 00:00 that night); an `event` record's member line states
  kills its take pays for.
- **Why does the planner make potions for works that never complete?** Report 023 (decision 58): on the new
  atlas 65% of the season's hours make consumables and the road ends at 82; 1,716 h go to a_peaceful_island,
  which stays open. The needs' rule has no "completes by the deadline"; proposed as the first half of 024.
- **What should the fleet play for first?** Answered by 022 (decision 56): no first-tier policy; the rule stays.
- **Does 021 hold in play?** The restart is confirmed (decision 54). Still to read, by 022's Summary and the next
  look: the outlook every three hours (about five minutes, `until` 21 days on), the Season card's "21 days only"
  (Alex's eyes), a `pl:` fight step's `wear` from the repaired solver, a `spend` record for a gold purchase.
- **What do `KILL_LOG` and `KILL_LOG_013` have to be now?** Their pins are prints since 021 (medians 1.17 and 0.92
  on the repaired solver's sets, the constants 1 and 0.88, eight and 23 samples of 11-19). To be measured on the
  journal's kill steps (022, section 2) and set with 023.
- Answered by 021 (decision 54): a greedy climb from empty slots is not monotone in its candidates — the climbs
  part in the lost tier on sets that survive equally long; repaired by passes to a fixpoint, the weapon free at
  the end, the narrower caps' answer as a start, three seeded starts. The 20 points were not the solver's: the
  forward model's stranding. The planner and the executor's gate did not disagree on a safe win either: Third's
  two pauses were potions the plan counted and the runner did not carry (decision 54). The offerings ended at 6
  of 15 on drained potion stacks. The questions were the three that follow the next entry, as they were asked.
- **Does 020 hold in play?** Answered by 021 (decision 54): the two whole-season outlooks of 020's code were
  killed at thirty minutes — the live World is not played to the deadline in that time. The question was, half
  answered (decision 53): the restart is confirmed (run `4zfd`, 08:39:04 UTC
  on 11-22, `0bd4b6a`, five steps re-attached) and the first outlook to the deadline started at about 08:41.
  Still open, read by 021, section 5: that run's record and seconds, and Alex's eyes on the Season card. The
  question was: after the restart (report 020, acceptance step 7): the journal's `boot` carries
  `0bd4b6a`; about ten minutes later an `outlook` record with `until` 2027-02-24T00:00:00Z and its seconds
  beside the service (seven to ten minutes expected; `KILL_MS` is thirty); the Season card says "expected at
  the deadline: N by the model"; the steps go on through the run. And how play changes now that `fightRec`
  answers its own search: the pauses "not a safe win", the event trips' members.
- **Why does the wider fight search answer below the narrower one?** The exact road loses 20 points to it and
  the fleet stands still from 12-24 by the model (decision 52). Task 021.
- **Do the planner and the executor's gate agree on a safe win?** Third's two pauses of 11-22 (Ogre, Bandit
  Lizard; decision 52). Task 021.
- **Why did the offerings of 11-22 end at 6 of 15**, and why did Fifth's interrupt take three hours for one?
  "no way to get 6×/8× Rat Hide" after the fights (decision 52). Read by 021.
- **Does 019 hold in play?** Half answered (decision 51): the restart, the status's `outlook` field and the
  first `outlook` record (21:04:31 UTC on 11-21, 180.9 s) are there and the steps went on through the run.
  Still open: a record every three hours, a run after a knob change, and Alex's eyes on the page (the layout,
  the folds, the texts on live data). Read by 020, section 5. The question was: after the restart (report
  019, acceptance step 7): the page opens on the
  Roadmap; `logs/status.json` carries an `outlook` field and the journal an `outlook` record about five
  minutes after the boot (two minutes' wait, 2½ of play), then one every three hours; the steps go on
  through a run (no `pause`, no gap in the action lines); ⭐ on an open achievement starts a new run 30 s
  later. And Alex's eyes: the layout, the folds, the texts on live data.
- Answered by 020 (decision 52): the old solve cache missed more every week (11.5k solves in the first week,
  51k in the seventh, each about 6 ms) and held 353 MB of results by day 60; exact, the season plays in 420 s
  and 683 MB. The question was:
  **Why is a run from the live World so slow and so fat?** 36–38 minutes and 2.2 GB to the deadline, about
  7 s a simulated day at first and 30–40 s after day 21 (decision 50). Task 020.
- **Does the outlook's road hold?** Each `outlook` record carries the next ten completions with dates; the
  journal's `ach` records say when they came. First line: Intermediate Lumberjack, expected about 21:20
  UTC on 11-21, done 20:27. Held against play at every later look.
- Answered by 019 (decision 50): a whole run takes 36–38 minutes; the first outlook says 98 at the deadline.
  The question was: **How long does a forward run take, and what does the first outlook say?** Nobody has
  timed one row since 009 (216–225 s); 019, section 5, measures it from the day's snapshot and prints the
  first road.
- **Does 018 hold in play?** The boot is confirmed (decision 49: run `k66s`, the three `boot: dropped` lines,
  five steps re-attached, no pause). Still to read, by 019, section 6: the offering interrupts of the next
  00:05 UTC (within five minutes of it), and the page (Alex's eyes). The question was: after the restart
  (report 018, acceptance step 8): the journal's `boot` carries
  `e68045a` and the five steps re-attach; the boot hour's raw log has `boot: dropped` lines for
  `ammo:v1:hive`, `ammo:v1:offeringsDaily` and the state's pins, and none for a queue item; no `pause`;
  `logs/status.json` rewritten every minute; the offering interrupts of the next 00:05 UTC come within five
  minutes of it; the page opens on Fleet without a Roadmap tab.
- **Does 017 hold in play?** Half answered by 018 (decision 48): 17:01–18:19 UTC was clean and the market
  file is written as designed; nothing was spent and no kill step ran, so the rest below is still unread.
  Restarted at 17:01:00 UTC on 11-21 (decision 47); read by 018, section 4.
  After the restart (report 017, acceptance step 8): a whole line in
  `logs/market/<day>.jsonl` at boot and one about every ten minutes; a `## Spent` table from `npm run journal`
  (the first entries expected: tasks coins for jasper crystals); no kill step of one unit while another step
  holds its potions; a `pl:` fight step's `end` withdraws the pieces of its `wear` and no other gear. And
  the sliver rule's price in play: does a fighter's combat road starve (decision 46)?
- Answered by 020 (decision 52): removed — a solve is served only for an equal key, and the gate proves it
  three ways. The question was:
  **Is the replay's noise repaired?** A few points turn on the order of solves (decision 46). Not in the
  clean-up (decision 47): with the Lab, measured as a band or removed by an exact cache.
- Answered by 017 (decision 46): 016 holds in play. The question was:
  **Does 016 hold in play?** The files are there since 11:43:34 UTC on 11-21 (decision 45). Read by 017,
  section 1: the first hours through `npm run journal`, and the craft steps of a two-a-run recipe (no pause for
  one missing ingredient).
- Answered by 016 (decision 44): 015 holds in play. Not yet exercised: a 462 (none since 11-13), an expansion,
  a kill step's food against a third of the bag (no kill step ran between the restart and 09:46 UTC). The
  question was: **does 015 hold in play?** (the boot's `plan: bank` line; tidy steps until 15 slots are free;
  no `bank/buy_expansion` while something is outdated; no `npc/sell` of sap or shell).
- **Is gear with a rare ingredient recycled when it falls ten levels behind?** Alex, 2026-11-21: kept for a
  while, decided later (decision 43). Back with 017.
- **Does 014 hold in play?** After the restart (report 014, acceptance step 7): a kill step's `plan` line names
  the potions and food it takes and its reset withdraws those quantities; no `restock`, `craft` or `gather` of a
  consumable inside an owned fight item; `mat:` and `src:` lines name the work they are for; "ran dry" without a
  `blocked` line. And the two defects of decision 40: "inventory full of protected working stock", and fights
  that rest while cooked food lies in the bank.
- **Would the Grand Exchange sell potions, food or algae for less than the fleet's hours?** Half the season goes
  into ingredients (decision 40) and report 014 priced the NPC merchants only (events, a tenth of a day's
  need). Alex allowed the read on 2026-11-21, and a regular one (decision 45): 017 starts the poll into
  `logs/market/`. The analysis follows after a few days of prices; buying is his decision then. The first
  read (report 017, decision 46): algae yes by a factor of ten (2 gold a unit, thin at the ask), sap yes,
  nettle no, potions not on sale; the poll starts with the restart after 017.
- Answered by 014 (decision 40): Third brews most, First cooks, the stock goes to the best-scoring work first.
  The question was: **who brews and cooks for the fighters, and who drinks first?** The wall at combat 33–35 is the potion's
  price (decision 32). The consumables round (014).
- **Does the event rule hold in play?** After the restart: `api GET /events/active` about every 2 minutes, one
  `plan: event` line a spawn (expected for now: "nobody needs it", "does not fit" or "members: none"), and the
  first member at an apparition once a role holder stands at mining or woodcutting 35. Read by 014, section 1.
- **How often do events really spawn?** `SPAWN_LOG` 1.64 rests on 33 spawns in 69 hours (decision 34);
  measured again at every log read.
- Answered by 013 (decision 34): what events pay this season and what they cost early. It was: row A against
  row E (no events), per event code.
- **Does 012's acceptance step 7 hold in play?** The restart is confirmed (07:31:51 UTC on 11-20, `[yewz]`).
  Read by 013, section 1, with the night of 11-19 to 11-20 (the offerings at 00:05 UTC, how the diamond chain
  went on) and every event spawn the log holds.
- Answered by 012 (decision 32): the bank's algae carries the potion fights for about a week (drunk by day 7;
  after that the fishing objectives' algae is drunk as it lands); the pig gives XP through combat 29 (the
  docs' reading of the gap rule); fight XP was read a third low and a kill priced at twice its time, both
  repaired.
- **Who strikes first?** Answered by 024 (decision 60): the API's initiative is the worn items' + 100 on 40 of
  40 fight sets; repaired by 025 (settled point 1). It was: the API's characters carry `initiative` 100, the
  simulator starts the player at 0. The
  record of `validate.ts` (turn and potion errors) decides it at the next potion fights.
- **Does 011's fix hold in play?** Acceptance step 7 (a kill objective beside one character only): not
  exercised by 21:49 UTC on 11-19 (report 012, section 1: seven decisions, no `gear:` step among them). Read
  again by 013, section 1.
- Answered by 011 (decision 30): combat stalls at 29–30 for the potion's price, not for the count; a by-product
  counts.
- Answered by 010 (decision 28): how the chains run in real play ("The first hours" of its report: nothing
  blocked, braked, stalled or lost); what the simulator's record counts (a predicted win that was lost: 44 of
  159 skeleton fights on 11-18, so "safe" is doing its work).
- **What does gear crafting cost this fleet?** The leaderboard shows it for the leader only. The planner's measured
  hours per level at 25–35 answer it; above 100 hours a level the plan falls back to about 100 points. Not
  exercised by 009's replay (decision 25): it matters once gear above 38 is in reach.
- Answered by 009 (decision 25): the rule is a spine for combat, crafting is not exercised; "safe" was not the
  wall at 25 — the gear was — and costs about 3 points at the deadline.
- **How do the chains run in real play?** From the restart of 2026-11-19 14:57 UTC: the first `src:` / `mat:` /
  `gear:` steps, the samples against their estimates, `flapping`, `blocked`, pieces made and who wears them,
  lost fights. The chat read the log only to 15:01 UTC (the restart, the re-attached steps, the potion
  brewing of decision 27); the file is 61 MB, so task 010 reads the rest and reports it.
- **Was the service restarted after 006?** Moot since the restart of 2026-11-19 09:15 UTC, which brought 006–008
  live together.
- **How did Fifth's trial day go?** Read from `logs/dev.log` in the next chat: a step about every 90 minutes, the
  samples against their estimates, the offering interrupt at 00:05 UTC, any `blocked`, `flapping`,
  `queue found stopped`, `no step`, and every lost fight. **The first minutes (read in the chat, 09:15–09:23
  UTC): clean.** Take-over dropped one item (`Move to (8, 6)`); Tanner's Exchange in 45 s (three cowhide were in
  the bank: `withdraw`, then the item-currency `buy` — it works); the read saw the completion (+2); the `claim`
  interrupt took 10 vermin leather and banked it; then `ach:highway_patrol:0@Fifth#1`, 45 kills, reset and fights
  as planned. The loop ran dry during the achievements read and was started again ("queue complete", then
  "queue started") — case 2 of the seam, as designed.
- **First to Fourth stood idle from 2026-11-18 21:03 UTC to 11-19 09:25 UTC**; switched on then (decision 24).
- **The simulator's record.** The Character tab shows "sim check: 200 fights · 44 win/loss mispredicted". What
  that counts (`src/sim/validate.ts`) and whether it bears on "safe" is to be looked at with 009's report.
- Answered by 006: why offerings run under 15 a day (decision 17).
- **The end of the season.** No date is published; 2027-02-24 is the working deadline. The leader's first
  achievement (2026-11-02) fits the announced opening of 2026-10-31 better than the API's 2026-10-24; if the four
  months run from the opening, the end is a week later. An announcement would settle it.
- Answered by 005: `craftTrain` is a model artefact, not the cost (design A.5); all five characters level combat,
  gear follows need and crafting stays with one crafter per skill (A.5, H.10).
- **Raids and the Grand Exchange.** Two public reads would show the raid schedule and whether players sell raid
  goods (`GET /raids`, `GET /grandexchange/orders`). Not needed this season; Alex would have to allow them.
- **Gems.** How many a reward bag holds and whether a non-member can spawn an event with them shows at 50 points.

## Known and parked
- `initiative` is on the character in the API; the simulator starts it at 0 (audit, report 002). Possibly wrong
  "who strikes first" against 10 monsters.
- A fighter that gets one raw chicken walks off to cook it and then rests anyway (report 002).
- A failed bank read empties the local bank; the 478 handler drops the whole stack (audit D.2). Closed by 006: 598
  treated as an outage, gathering training at skill 35–39.
- The dev log is shared by smoke-test services; the verify skill's `drive.mjs` and `hive-probe.mjs` are stale
  (audit F.3).
- From report 003, not fixed: a `buy` of more units than the bag holds answers 497 and would walk bank ↔ merchant
  forever (the hive's `buy` items take their quantity from the plan; reasoned, not run); a full bag is discovered
  only at the destination, so every full bag pays a round trip; a helper's bag full of protected raw material with
  a second raw material missing pauses the queue ("inventory full of protected working stock"); junk gear is still
  decided by `keep`.
- Behaviour since 003, by design: a gear swap at the bank no longer empties the bag, so a fighter's incidental
  drops reach the bank only when the bag fills, at a reset or with a helper's delivery. Anything that counts on
  those drops being in the bank waits longer.
- Spending since 003: the Nomadic Merchant standing order now really buys — one Lost World Map (15,000 gold) per
  level-20+ character without one, then backpacks (50,000), from bank gold down to the 20,000 floor. Alex accepted
  this on 2026-11-18. It bought five maps for 75,000 at 22:52 UTC on 2026-11-21 (decision 52); the journal
  writes no `spend` record for a merchant interrupt's gold — rides along with 021.
- From report 004, not fixed:
  - **Rest time.** The docs say 1 second per 1% of missing HP, minimum 3 s; the client and `domain-rules.md` use
    5 HP per second. They agree only at 500 max HP; the fleet is at 470–565 and growing.
  - **Movement** costs 5 seconds per tile crossed (docs). Since 006 `nearest` ranks by it (`travelSec`); no other
    estimate in the client uses it yet (the hive's lane pace, `trainRecipe`'s field seconds).
  - Closed by 006: no `transition` anywhere in the runner. Keys, tolls and `has_item` are still out (9 of the 30
    transitions): the lich, the dryads, the island, the cultists, the priestess, the northern lava cave.
  - **Offerings run at about 10 a day** against a cap of 15; the causes are in decision 17. The 467 favors left
    need 31 days at the cap, 47 at 10 a day; both fit, the slack is not large.
  - **The event standing order sends one character per spawn**; no monster or resource order was ever dispatched.
    The Magic and Strange Apparitions need 35 and 30 days of spawns with five characters, five times that with one.
  - **The atlas** has no kill time and no farmable set for nine normal monsters of level 45–51 and five bosses;
    `monsters[].minLevel` ignores access (the cultist alchemist behind the cloak); `gatherTrain.alchemy` is empty for
    16–19 and 31–39.
  - **Stale documents**: `CLAUDE.md` and `docs/game-actions.md` say about 2,000 actions an hour (the API: 5,000 for
    actions, 2,000 for data, 300 for account reads); `docs/game-actions.md` lists 32 actions of 35 and says the
    group fight lacks `participants`.
  - Smaller "by hand" gaps on the road: claiming pending achievement rewards, reading achievement progress, buying
    with an item currency (map F).

- From report 006, not fixed:
  - A 598 at action time pauses the queue (decision 16); fixed in 008.
  - `route()` takes the first transition found between two regions, not the nearer one (today only the lava cave's
    two keyed ones), and the fewest transitions, not the least time. Matters with keys and tolls.
  - The restricted reading is unproven: the Enchanted Forest is taken to be entered and left only through its
    transitions. Watch the first paid entry.
  - `trainingMonsterFor`'s memo is per bank and level, not per position: right while everything freely reachable
    is one connected set, which it is today.
  - The hive calls `trainingResourceFor` without the reachability filter; the UI pickers (`availableMonsters`,
    `availableResources`) still list what cannot be reached; a "Move" item from the queue editor and a manual
    move from the map carry no layer (the editor's now means the overworld). All of it goes with the clean-up.
  - `runOffering` still catches 598 and 575 itself (redundant, harmless); `src/plan/roadmap.ts:83` still lists the
    backpack as an event buy (deleted with the Roadmap's suggestions).
  - In the fake, a lost fight sends the character to (0, 0) on the overworld — a guess, not seen in the game.

- From report 007, not fixed (the core's second round, task 009, unless said otherwise):
  - Alchemy 12–19 has no way to level: sunflowers give no XP from 12, nettle needs 20, the `train` item does not
    craft alchemy (`src/state/store.ts:13-18`).
  - Pigs are a safe win only with First's own mushstaff, which is not in the bank.
  - The forward model deposits nothing that is gathered or dropped, makes no gear and simulates no event; a full
    run to the deadline is 8–14 s (the outlook of task 010 must not run it on the service's thread as it is).
  - Five pairs of functions exist twice, the planner's and the old one (`pickMonster` / `trainingMonsterFor`,
    `pickNode` / `trainingResourceFor`, `nearestSpot` and `travel` / `nearest` and `nearestBank`, `fightRec` /
    `forecastVs`, `craftsPerLevel` / `trainRecipe`); the clean-up decides which survive.
  - `events.json` is not loaded by `loadCatalog`; the core takes event codes from the atlas.
  - Every 90-minute chunk starts with a full bank reset, also when it continues the same target; kept on purpose
    in 008 (it brings a fighter's drops to the bank), looked at again with measured costs.
  - Guesses in the core's numbers, most doubtful first: combat hours to a gate from the atlas's plus set; the
    bundle level of a kill from the atlas's safe level; 1.5× actions for a rare drop; the log factors 1.3 and
    1.05; offerings at 10 a day and 20 minutes; 1.95 h a task; `craftK` 0.1 and 60 h above 40.

- From report 008, not fixed (and see decision 22):
  - `world.current` holds only the planner's characters: with Fifth alone on it sees no step and no reservation
    of the other four. Ends with 010.
  - `left` comes from the last achievements read; a short tail step of an objective can be decided twice within
    the read cap.
  - `QUEUE_KINDS` is the restore filter: `claim` and `prepare` items are dropped at a restart (a claim is
    re-issued at boot).
  - `runOffering` turns a 598 at the altar into a pause; for an owned character the planner then removes the
    offering interrupt and that day's offerings are lost for it.
  - Two string couplings: the outage hold is recognised by its note text, the "ended empty" reason by the
    `skipped: ` prefix of the activity log.
  - `reconcile()` and the planner's boot both read `/my/pending_items`.
  - Guesses in the runtime's numbers, most doubtful first: the stall time (20 min or 5 × the unit estimate; a
    craft step's batch sourcing is not measured); the 6-hour block; the brake (7 starts in 10 min) and the three
    strikes; six reads an hour; the first level of every run of level steps is never sampled.
  - The harness's fake has no XP and no levels, so no scenario exercises a level sample or the release of a long
    block by a level-up.

- From report 009, not fixed (010 unless said otherwise; and see decision 25, "Known as it goes live"):
  - Many tiny supply steps: a `mat:` craft of one to ten bars is five seconds of crafting behind a bank reset;
    a `mat:` step that gathers its own field inputs would be today's items too and remove most of them.
  - `waitingOf` lists crafted_with_honor as "no field source"; the honest reason is 12 tasks coins. `inputsOf`
    gives up on a material sold only for coins before the bill can price it.
  - Steps persisted by 008 carry no `wear`: they reserve no gear until they end (one step each after the restart).
  - `fleetSec` prices a kill by the highest-level character that wins it, not the quickest; `firstWin` and
    `winLevel` take a win to hold at every higher level; `roadRate` ignores monsters above the road's top level.
  - The subset rule of the solve cache takes a smaller pool never to find a better set.
  - The check's gear table attributes some copies to the step's `for` when the needs moved in between.
  - The UI bundle grew to 389 kB: `src/state/planner.ts` brings the core into it.
  - Guesses in the numbers, most doubtful first: the wall reading; potions as an inexhaustible stock;
    `NEED_RATIO` 0.85 and the ten-level horizon; a shared objective counted whole per fighter; the solver caps
    (3 and 6 a slot); a craft at 5 s and no bank-reset time per step; the coins-spent variant as the measure of
    what spending is worth.

- From report 010, not fixed (011 where said; and see decision 28):
  - Rule 4 and the forecast's potion count: 011. A shared objective counted whole per fighter: 011.
  - The brew batch is sized by the item's fights left, so a step's last fights brew two potions an expedition.
    Moot while no fighter drinks; back when potion fights are.
  - Favor drops are not counted (`perOf` knows no character); five characters accept the same combat offering
    at once and race for the bank's items (two 404s on 11-19, harmless).
  - `fightRound`'s refusal says "not a safe win" for an expected-mode loss; two restore potions in the two
    utility slots fire together in the simulator, the game may fire them one at a time.
  - `atlasKillSec` still comes from the atlas made with the old objective (used when the pool has no win, and to
    rank a drop's sources).
  - `CLAUDE.md`'s gear-model paragraph describes the old `killSeconds` and `BREW_BATCH`; 011 may correct it.
  - Guesses in the numbers, most doubtful first: potions a fight by the forecast; by-products in `potionSec`; a
    boost or antidote once a fight; `BREW_MAX` 45; an offering issued again after an hour, three times a day;
    the brake's numbers (6 of one target, 20 of any, 10 minutes, 30 minutes); favors until the reset.

- From report 011, not fixed (012 where said; and see decision 30):
  - The node of a `src:` gather is the least `gatherSec × rate` for everyone (`targets.ts:71`, `:80`), and a
    parent craft's own gate is neither tested nor priced (`supply.ts:167-180`): 012. The fight-XP formula and
    the kill and craft seconds against the log: 012.
  - Work (c): a tool for an open gathering objective is judged per role holder (`gear.ts`, the loop over
    `targetsOf` inside work (c)); 0 cases in the replay.
  - An objective's own craft step in flight is not subtracted from its demand (`supply.ts:171`): the shortfall
    is over-counted by one step's materials while it runs.
  - A made piece goes to whoever resets first — now the larger part of the duplicate gear (row A's 19 pieces
    for arachnophobia are one need whose holder moves). Still parked; next in line after the prices.
  - Banked potions ride on fights that do not need them (a utility slot filled with a stack that is used 0
    times); harmless while none is drunk.
  - Cooked beef deposited by a step's tail and withdrawn by the next fight step 13–48 s later; food is 9–21% of
    a fighter's time (Fifth ate 133 times in 136 fights).
  - Two monster events spawned on 11-19 (18:12, 18:52 UTC) with no `interrupt event` and nothing in the log to
    say why (`eventorders.ts:84` writes "nothing to do" to `eventPlans` only). For 013.
  - The offering hunt lost 10 of 164 fights on 11-19 (Fourth 5 of 41): under one in five, left as it is.

- From report 012, not fixed (and see decision 32):
  - A restart repeats one action of every running fight or gather item: the counter is written only after the
    cooldown wait (`src/state/exec.ts:508`, `src/state/queue.ts:470`, `:363-365`).
  - A drop objective's step is at least one item: one goblin guard foot is 18–25 h of kills (row B, from day
    38). The fix is to chunk drop objectives in actions, as `src:` steps are.
  - Who brews a fighter's potions is not modelled (the one-unit stack, `forward.ts:104-107`); the drinks take
    stock that supply banked for an open parent; `gatherPays` and food stay on the old reading. All three: the
    consumables round.
  - The bill and `fleetSec` keep the static source: a miner's `src:diamond_stone` runs at the coal rocks about
    30% longer in wall-clock than the bill says. No credit for a node's other drops (0 coal is short today).
  - A step's fixed cost is once a step: several bagfuls walk once each (30 planks: 538 s against 197 s), a
    reset that strips a whole fight set costs 120+ s of bank moves (`STEP_BANK_SEC` is the median, 42 s).
  - Outside the planner, still on the old readings: `src/state/queue.ts:708` `trainingMonsterFor` (no wisdom),
    `src/plan/events.ts:97` (an event fight at the field price; the owned characters leave `fieldOrder` with 013), `src/sim/combat.ts:451` (the UI's
    rest at 5 HP/s), `CLAUDE.md`'s combat-training paragraph (the old gap rule).
  - `supply: supply:` in every supply step's why (`decide.ts:295`, `:318`).
  - Guesses in the numbers, most doubtful first: `KILL_LOG` 0.88 on reconstructed sets; zero XP more than 10
    levels above (gaps 11–16 unseen); the one-unit stack; `STEP_BANK_SEC` 42 s; the log's bank of the
    by-product ingredients.

- From report 013, not fixed (and see decision 34):
  - Bag stock is not stock: the bill counts the bank only (`src/plan/planner/stock.ts:43-46`); a 210-gather
    diamond chunk was planned 34 minutes after the last stone lay in a bag. For 014.
  - An event fight's potions are free in the membership gate and brewed in the field by the executor; the
    executor takes a utility potion stack whole and banks most of it at a reset. Both: 014.
  - A trip fights or gathers until the tile goes, also when the demand was a handful of drops (two demon
    horns); read in the chat (`tripOf`: `times: 0`). The forward model caps the event work at the demand.
  - An event trip is not a `Step`: its set is not reserved between the poll and the member's reset (the
    executor's 404 / 478 handling covers the race), and the forward model's events wear the step's set.
    `sent` lives in the process: after a restart a member whose trip was removed can be sent to the same
    spawn once more.
  - Closing the gate is in no calendar while one of its three monsters has no member, so its 500 demons are
    never fought for it (the rule as settled: the achievement must complete).
  - A mixed fleet: once the core has evaluated a spawn, the old `fieldOrder` sends no non-owned character to
    it. Not the case today; goes with the clean-up.
  - Guesses in the numbers, most doubtful first: `SPAWN_LOG` 1.64; the kill seconds at an event (no event
    fight was ever logged); usable seconds (both walks taken as the tile's walk to its bank); the shares
    assume no two spawns overlap; "can ever be a member" looks ten levels up with today's pool.

- From report 014, not fixed (and see decision 40):
  - Planned food without a bag cap; the food in the plan picked by heal alone. Both: 015.
  - A trip and a fight step carry one stack of a potion; the forward model's event work is not capped by it.
  - A level step's craft sample is set against a craft-only estimate (`src/state/planner.ts:260-265`):
    "slower than expected", 117 s against 3 s. A level step triggers no achievements read
    (intermediate_alchemist, complete since 12:23 UTC on 11-20, is read at the next objective's end).
  - An owned character's `task-loop` (filler) still provisions food and potions by itself.
  - A kill source inside a craft step fights with `take: {}` while its price counts the pool's potions.
  - A need's potion set searches at most twelve potions, by code (`bis.ts chooseGroup`): from alchemy 40
    (17 potions) the minor and small health potions and the antidote are never weighed.
  - The solve cache keys a set on a potion's presence, not its quantity; the step's kills are capped by the
    stock, the price is not.
  - Three role holders take one gated level for one parent's points (`lvl:mining:35`, three miners, +3).
  - Not traced: whether what a running `src:` step has gathered counts twice, as bag stock (`bagsOf` leaves
    out a step's inputs, not its product) and as that step's units in flight.
  - Guesses in the numbers, most doubtful first: `KILL_LOG` 1 (eight decomposed steps, median 1.087; 1.27 over
    23 samples with the in-item food making left in); the cache shortcuts that keep a row inside the backstop;
    `HORIZON` 2, `MARGIN` a fifth, `NEED_RATIO` 0.85 for consumables; `USE_SEC` 4.5 s.

- From report 015, not fixed (and see decision 42):
  - Worn-only codes move through the bank: every reset strips the worn set into it, so the free count moves by a
    few slots a reset (`TIDY_BELOW` 15 absorbs it); with no slot the stripped piece stays in the bag.
  - `planMake` sources an ingredient per product, not per run (61 runs need 122 nettle, 121 gathered): 016.
  - Fifth's second ogre fight of 11-20 22:41 UTC was lost with 8 of 9 worn potions drunk: a forecast miss, not a
    stack run out; only the record of `validate.ts` says how far off.
  - A supply line's "N short" sums every parent's shortfall and names the best parent.
  - The forward model raises max HP with a level but not the bag: its food cap stays a third of the first bag.
  - An `api` line's body is cut at 160 characters, so a reset's potions cannot be read from the log. The journal
    (016) records what a step took.
  - The three changes that reach the replay (the bag cap, the food that fits, the sell floor) were not run apart.
  - Guesses in the numbers, most doubtful first: the ladder doubles (two purchases and today's price); the
    season's codes (the forward model: 179 with the tidy); `TIDY_BELOW` 15, `EXPAND_BELOW` 10, `TIDY_MARGIN` 10;
    "no solve today picks it" (not gear by need's own solves, not a level's next pick); a recycle's returns.

- From report 016, not fixed (and see decision 44):
  - The journal keeps a step's totals, not the order of its actions: which codes a reset withdrew and wore, in
    which order, and a walk back to the bank mid-step are in the raw log only (an `api` line's body is now cut
    at 600 characters).
  - The meter is in memory: a step re-attached at boot ends `partial`. `end.wall` of such a step counts the
    downtime; the meter's `s` does not.
  - No record for: a spawn whose verdict is never set (nobody free for its whole hour); a level passed while
    the service is down; a merchant interrupt's sales by code (its `int-end` has the count and the gold).
  - `made` sums what a tidy step's recycles gave back over its codes; a fight's turns and HP are not metered.
  - The meter's bucket for characters the planner does not own is never cut (small; all five are owned).
  - Nothing rotates the raw log: about 21 MB a day.
  - Why the boot line of 08:49 UTC called Wooden Shield and Iron Armor outdated was reasoned (the solves moved
    with the worn sets and the bank), not recomputed: that World is not in the log. From 016's restart on the
    day's snapshot and a step's `wear` hold it.
  - Guesses in the numbers, most doubtful first: the meter's side of the report's comparison (no echo in the
    old log; a round trip of 0.8–1.1 s an action taken from the smallest gaps); a made-up day of 134 kB; the
    snapshot fixture is composed, not written by the service.
- From report 018 (decision 48), parked until the runner is next opened (the group-fight round):
  - the branches only an old item shape reaches (the report's table under "What is left", with `path:line`);
  - a `train` of a gathering skill or of combat now ends in `runTrainCraft` and pauses ("no Mining recipe
    …"): nobody writes one, boot drops a stored one, only a hand-written harness queue reaches it;
  - `PlannerState.optedOut` stays in the type and in `ammo:v1:planner`; nobody reads or writes it;
  - `availableResources` (`src/state/events.ts`) and the exports the report's notes list are unused;
  - a character that is off still runs a stored queue of surviving kinds after a restart, and a running
    `prepare` of such a character has no ⏹ in the page;
  - `package.json`'s description still names the hive; the Monsters table's last column and the skills
    card's fifth grid track are wider than what is left in them (019 draws there anyway).

## In the game's UI, for Alex
- All five are the planner's since 2026-11-19 (decision 24): nothing to do by hand. "🧭 planner on" in a queue
  panel hands that character back; handed back, it stands still (decision 48: nobody else writes a queue).
- From the restart on 018's code: no Roadmap tab (it comes back with 019, drawn from the planner), no hive,
  no pins, no queue forms. Each character's step and its why are in its queue panel on the Character tab.
- Lost World Maps: bought by the planner's merchant interrupt; nothing to do by hand. Five were bought on
  2026-11-21 (75,000 gold).
- From the restart on 020's code: the Season card's "expected at the deadline" is the model's number for the
  whole season. It reads low (78 from the 11-21 World) while the fight solve stands as it is (decision 52).
- From the restart on 023's code (11:48 UTC on 11-23): the Season card's outlook is 21 days again and reads
  lower than before (46 by 12-14; it was 57 that morning) — the model no longer counts event kills the potions
  cannot pay for, and the new atlas (decision 58). Offerings end sooner and more often un-done: nothing is
  brewed or cooked inside them any more.
