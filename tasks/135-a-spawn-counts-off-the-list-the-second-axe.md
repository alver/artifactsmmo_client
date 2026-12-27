# 135 — A spawn counts for a row off the list; the second hand's axe

**Two of the season's last rows end on spawns, and both leak today. draconic_harvest needs 100 Red Dragon Scales, dropped
by the Red Dragon alone (`small_becomes_great`, about one spawn in two days): three spawns passed on 12-24 and 12-25 with
"nobody needs it", because the achievement is on no list — and listing it sends the fighters to the standing kill of baby
dragons in sets that are not ready (tried 12-26). magic_harvester needs 329 Magic Sap at one in ten gathers of a spawn's
tree, and the second of its two hands chops with no axe, at half the first's speed. This task gives the stage a `spawns`
list — an open achievement named there is demand at an event's spawn and nowhere else — and makes the tool of an event's
extra gatherer a need. A cap: three hours — A first and whole; what does not fit of B is said and left. An engine change:
a restart (Alex's), not inside 20:30–22:30 UTC, nor in the two hours before a Sun window (Mon, Wed, Fri 21:00 UTC).**

Read first: `docs/arch/planner/events.md` (the demand, the members of a live spawn, a spawn's stock),
`docs/arch/planner/stage.md` (a stage's fields, what a stage narrows), `docs/arch/planner/needs.md` (Tools),
`docs/arch/planner/order.md` (rule `tool`, the hunter's rule), `docs/arch/gear.md` (a job's set from the bank),
`tasks/110-…report.md` (a spawn used whole, the workers after the fighters).

## Why (`logs/journal/2026-12-24…27.jsonl`, `logs/world/2026-12-27.json`, `public/data/`)
- **The row.** draconic_harvest, 4 points, open: dragon_bone 35 of 250, baby_red_dragon_scale 73 of 100, red_dragon_scale
  0 of 100. The Red Dragon (level 51, 5,000 HP, fire 300, fire res 80) is the content of `small_becomes_great` (60 min)
  and of no map tile: dragon_bone 1 in 10, red_dragon_scale 1 in 10, sonnengott_key 1 in 40. A hundred scales are about
  1,000 kills inside spawn hours.
- **Three spawns passed.** The `event` records of 12-24 07:08, 12-25 12:40 and 12-25 19:28 UTC, each: "nothing to do —
  nobody needs it: no open objective kills or gathers its content, no open parent is short of its drops". None spawned
  12-26 or 12-27 to 10:00 UTC. The fleet has never fought it.
- **Listing it is the wrong tool this week.** 12-26 09:34 → 13:22 UTC it stood on `achievements` (with a_peaceful_island
  and carnivore). 13:20 Fifth took `ach:draconic_harvest:0`: "Fight 20× Baby Red Dragon … 224 Dragon Bone left, +4 pts in
  ~2292 h; 1 now (4.4 h) with 24 Fire Res Potion … rests … the Baby Red Dragon's kill waits for its belt: Fire Res Potion
  57 of 96". The standing kill waits for the Altar Totems (a_favored_champion, ~12-30) and the set that drinks nothing;
  the bones mostly come beside the Sun's keys (the same monster, `src:sonnengott_key`). The spawns cannot wait: one missed
  is two days at the season's tail.
- **The second hand.** magic_harvester 171 of 500 (3 points), magic_lumberjack 1,490 of 3,000 (2 points); the Magic Tree
  (woodcutting 35, a spawn's node: wood 1 in 1, sap 1 in 10). Two characters meet it: Second (woodcutting 50) wears the
  fleet's one Mithril Axe (−50%) — 12-27 10:04 UTC 57 Maple Wood in 1,140 s, 20 s a gather; Fourth (35 by `hands`) wears
  no tool — every `lvl:woodcutting` step of 12-25/26 has no `weapon` in its `wear`, 135 Dead Wood in 5,400 s, 40 s a
  gather. The bank holds no axe. `needs.md`, Tools: "for each gathering lane's one holder (… without the event lanes'
  extra gatherers)". A Mithril Axe is 8 Mithril Bars, 3 Owlbear Claws (598 banked), 3 Wolfrider Ponytails (559), 3 Dark
  Essence (92), 3 Vampire Teeth (113); Second forges it at weaponcrafting 50. With it two hands gather about a third
  more a spawn (est.: ~10 spawns for the sap become ~7). No Magic Apparition spawned 12-24 → 12-27 10:00 UTC.
- A third hand is not the answer: First at woodcutting 25 is ~184,000 XP from 35, 23 XP a Dead Wood gather.

## Where this starts
The top of `origin/rework` (`1d6a2a3`, 134) — name it.

## The change
- **A. `spawns`.** A stage field `spawns`: a list of achievement codes. An open achievement named there and not on the
  stage's `achievements` is demand at an event's spawn whose content serves one of its objectives — its monster's kill, a
  drop of it, a gather of its node — as a listed objective's item is: the event's order, its members (the fighters
  first, the workers after them, each admitted at the floor in its set with the potions `alone` allows that monster), a
  spawn's stock for its next hour, the event's share in the forward model. It is a target nowhere else: no standing
  kill or gather, no parent, no need, no bid, no training, no place in a hero's day. Its count moves by the echoes as any
  objective's; done, it is no demand. A code also on `achievements` is listed and `spawns` adds nothing to it. An unknown
  code is named and left out as the other fields' are. The Stage card shows the list; the event's line names the row
  ("… for draconic_harvest (spawns)").
  The stage file already holds `"spawns": ["draconic_harvest"]` in stage 5 (the chat's line of 12-27: today's engine
  drops the key unread), so the change is live at the restart; `alone.red_dragon` is `fire_res_potion`,
  `greater_health_potion`.
  Then say, on the live World: who is admitted to the Red Dragon today, in which set and with which potions, at what p;
  the kills each brings in a spawn's hour and the scales a spawn; the same with five Altar Totems in the bank. If nobody
  is admitted, say what is missing (a piece for `pieces`, a potion for `alone.red_dragon`) — the chat writes that line.
- **B. The second hand's tool.** A character that an event's gather takes beside the lane's holder (the event lanes'
  extra gatherers; Fourth by `hands`) has that lane's tool as a need by the Tools rule, on its own hours: H0 its share of
  the gathers the open listed gathering objectives still ask at that node, H1 the same with the tool, the tool needed
  where its G is under H0 − H1. Its crafter's rule `tool` makes it; the job's set takes it from the bank as today, and the
  holder's own tool is untouched. No tool is asked for a character that meets no open node, nor a second for one that
  wears the lane's best. Say for the live World: the tool asked (a Mithril Axe is expected), its G, H0 − H1, and whether
  anything else it touches moves (the bars against `taskKeep`, the mining holder's hours).
- No request to the game beyond what the service already makes; no poll added.

## Rules
- **No request to the game.** The live World: `logs/world/2026-12-27.json` (the day's snapshot, read from the live
  folder), or a copy of `.ammo/storage.db` and its `-wal` in `D:\Temp\ammo-135` (never opened in place; `ammo:v1:token`
  never printed, logged or copied further); deleted at the end.
- `stage.json` is read, not edited (the chat's). No whole-road run (no outlook, no `check -- planner`). `decide()` stays
  pure on the World.

## Proof
1. The events' check (`check-cap-spawn` or its neighbour), red on the start: an open achievement on `spawns` and off
   `achievements` — its event's spawn has members and a stock; a day of decisions on that World holds no step, need or
   bid for it outside the spawn; the same World without `spawns` says "nobody needs it"; a code on both lists decides as
   the listed one alone.
2. A scenario on the fake: the Red Dragon's spawn with `spawns: ["draconic_harvest"]` — the admitted go, fight to its
   end and return to their steps, the count moves, no Baby Red Dragon step follows from it.
3. The tools' check: an extra gatherer with no tool and an open event gather — the tool is a need, made, worn at the
   node; none where no event gather is open; the holder's need unchanged.
4. `s9-decisions --compare`: on a World without `spawns` nothing moves but the tool's need — or say what did. The gate.

## The report
`tasks/135-a-spawn-counts-off-the-list-the-second-axe.report.md`, its row in `docs/tasks.md`: A — what `spawns` is and is
not, the Red Dragon's table (who, set, potions, p, kills and scales a spawn) today and with the totems; B — the tool, its
G and the hours it saves, when it is made; what was left; whether a restart is needed.
