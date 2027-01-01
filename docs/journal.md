# The journal

Task 016 (decision 37 of `docs/rework.md`). The service writes, beside the raw log, what the planner decided and what
each step did, as one JSON record a line, at the moment it happens and from what the engine knows then. It is never
derived from the raw log. The reader is `npm run journal` (`scripts/journal.mts`).

## The files

All of them are under `logs/` (ignored by git), and all times are UTC.

| file | what | written |
|---|---|---|
| `logs/raw/<YYYY-MM-DD>/<HH>.log` | the raw log: every line `devlog` writes (API calls, notes, heads, the activity log, the planner's plain `plan …` lines) | appended every 500 ms; each line goes to the file of its own time stamp, so an hour's or a day's turn needs no timer |
| `logs/journal/<YYYY-MM-DD>.jsonl` | the journal: one record a line | at once, to the file of the record's own day |
| `logs/status.json` | what each character is on now | rewritten whole every minute and at every `step` and `end`, through `status.json.tmp` and a rename |
| `logs/world/<YYYY-MM-DD>.json` | the day's snapshot of the World | once a day: at the first minute after 00:00 UTC, and at boot when the day has none (after the first achievements read) |
| `logs/market/<YYYY-MM-DD>.jsonl` | task 017: the market read, the Grand Exchange's orders summed per code (below, "The market") | a line a poll: at boot, then every 10 minutes (20 when the orders take more than 10 pages) |
| `logs/hang/<stamp>.txt` | task 126: a hung service's stacks (`scripts/service/stack.mjs`), its `hang` record's `stack` | by the supervisor, before it kills a run that sent no beat for 3 minutes |

- `logs/dev.log` gets no more lines. It is the archive from 2026-11-13 to the restart of task 016.
- A service on any port other than 5173 (a smoke test with throwaway storage) writes under `logs/port-<N>/` instead.
- Nothing is rotated or deleted.
- A write that fails is dropped, and the runner goes on.
- Which file a line goes to is `src/lib/journal.ts fileSinks`. The service gives it the disk (`src/server/main.ts`).
  The harness gives it a Map, so the checks write no file.

**The service is down when `status.json` is more than two minutes old.** With anybody on, it is rewritten every
minute.

## A record

Every record has these keys:
- `t`: the time, ISO, UTC;
- `run`: the run id, the four-letter tag of the raw log's lines (`[lxra]`), new at every start of the service;
- `k`: the kind.

The other keys depend on the kind. A key without a value is left out. Seconds are whole unless the key says
otherwise; `h` is hours.

A run's records start with its `boot`. Anything written before it, such as the offerings catch-up of `resumeQueue`,
waits for it (at most 100 records).

## The kinds

### `boot`: the service started (`src/state/planner.ts resumePlanner`)
- `dev`: true under `npm run dev`;
- `commit`: the full hash the checkout stood on at boot, read from `.git/HEAD` and its ref;
- `branch`;
- `chars`: one entry per owned character:
  - `step`: the step key it re-attached;
  - `took`: the items dropped when it was taken over (`[id] text`);
  - `ints`: the interrupts still queued (their `int-end` will be `partial`);
  - `{}`: it decides after the first achievements read.

The working tree may differ from the commit: the service runs `src/` as it is.
```json
{"t":"2026-11-21T08:49:14.012Z","run":"lxra","k":"boot","commit":"e66621e0c4…","branch":"rework","chars":{"First":{"step":"lvl:mining:35@First#3"},"Second":{"step":"ach:intermediate_lumberjack:0@Second#14"},"Third":{"step":"src:nettle_leaf@Third#5"},"Fourth":{"step":"lvl:mining:35@Fourth#9"},"Fifth":{"step":"lvl:mining:35@Fifth#2"}}}
```

### `step`: a decision (`planner.ts start`)
- `who`, `key` (`<target>@<name>#<n>`; a key can come back later, since `#n` counts the consecutive chunks of a target), `target`;
- `as`: the answer, one of `objective`, `level`, `filler`, `fallback`, `supply`, `tidy`;
- `rule` (task 065): the rule of its role's order that took it (`Step.reason.rule`, `decide.ts ORDER`; `tidy`, `cut`, `bag`);
- `work`: the core's `Work`, e.g. `{"kind":"kill","monster":"vampire"}` or `{"kind":"recycle","codes":{…}}`;
- `units` and `h`, planned;
- `score`;
- `why`;
- `text` (task 028): the text its queue item carries (`road.ts stepText`: its field item, craft, buy, task or train item), what the page's last steps show;
- `parent`: a supply step's parent; `for`: a gear step's fighter;
- `wd`: what the step takes from the bank, by code (potions and food for a kill step);
- `wear`: the set its job wears, slot → code;
- `cancel` (task 125): the task its visit cancels for a coin (the day's count, `state/income.ts cancelDay`);
- `until`: the end of an event's tile;
- `beat` (S10-03): the three candidates ranked just below it by today's scoring (the reason's `next`: what fits the
  deadline first, then points an hour), each `{target, rule, score}` — `rule` the first rule of the role's order whose pool
  holds it in this decision (`decide.ts rank`; left out where none does);
- `cut` (S10-03): the candidates a filter removed before the ranking, a count by the filter's name; `cutTop`: the three of
  highest score (those with one first) as `{target, by}`. A target counts once, by the first filter that removed it. The
  names (`decide.ts CUTS`):
  - `role`: what the role forbids — a fighter's work that is no kill, a worker's kill or combat level, a kill a fighter's
    pick or a capped fighter's rule holds, a gate's gather a capped fighter takes, a listed drop a faster worker hunts;
  - `outside`: a worker's filler outside its lanes; `fishing`: a worker without the fishing lane;
  - `trainKill`: a training's kill the fighters hunt (`TRAIN_HUNT`);
  - `noXp`: a fighter's kill that gives it no combat XP while it has an XP pick;
  - `stage`: a gear craft past the stage's number; the cooking holder's hunt under the stage's fishing;
  - `brake`: held by the brake ("flapping"); `block`: a block of the target;
  - `goldDay`: the step the day's gold refused (task 096, `refused`);
  - `belt`: a kill's belt short of its next trip (`docs/arch/planner/food.md`);
  - `hunter`: a stock's kill that is another capped fighter's, its hunter free (a belt's: hunting there);
  - `brew`: a potion's leaf (a fighter's kill aside) that pays more brews than the fewest other leaf of its recipe (`docs/arch/planner/farm.md`);
  - `keys`: a leaf behind a listed raid's keyed door whose trip would leave fewer keys than an entry a member, or that
    would fetch less than a bagful and less than all the ask lacks or a tenth of a bagful.

Task 025: a kill step's `why` ends with its verdict — "wins 96% of fights, 151 s a win" (the rolled win rate p of the set it
wears and the expected seconds a win, a loss priced in; the core's `Step.fight`).
```json
{"t":"2026-11-21T00:47:11.400Z","run":"tdhi","k":"step","who":"First","key":"ach:the_reaper:1@First#1","target":"ach:the_reaper:1","as":"objective","work":{"kind":"kill","monster":"vampire"},"units":11,"h":0.212,"score":0.1342,"why":"objective: the_reaper: 120 Vampire kills left, +3 pts in ~20 h; 11 now (0.2 h) with 14 Air Boost Potion and 93 Minor Health Potion and 12 Cooked Trout from the bank","wd":{"air_boost_potion":14,"minor_health_potion":93,"cooked_trout":12},"wear":{"weapon":"steel_battleaxe","body_armor":"skeleton_armor"},"beat":[{"target":"lvl:combat:44","rule":"xp-pick","score":0.0611}],"cut":{"role":12,"block":1},"cutTop":[{"target":"src:ash_wood","by":"role"},{"target":"lvl:mining:35","by":"role"},{"target":"ach:the_reaper:0","by":"block"}]}
```

### `end`: a step is over (`planner.ts next`, `handBack`, `resumePlanner`)
- `who`, `key`;
- `units`: done; `of`: planned;
- `wall`: seconds from the decision to the end, interrupts inside it included;
- `ran`: the step's running seconds, the planner's own measure. Only the time when one of its items was the head and the queue ran counts, without an outage hold;
- `plan`: the planned seconds;
- `how`, one of:
  - `done` (with `why` where its party ended with a reason: "the raid's window is over (…)");
  - `blocked`, with `why`: a paused item, or "stalled";
  - `empty`, with `why`: it ended with no unit, and is blocked as such ("ended empty", then the skip's line and the
    reason its party ended with: "ended empty: Fourth's bag is full") — but a train step whose `why` ends "— the fleet
    supplies it" (its material went), and a party's step a member left or could not come to ("ended empty: First left the
    party — called to the raid (enchanted_fairy)", "… is not reachable from …") or that stalled waiting for a member
    ("stalled: … — waiting for Second (inside its offerings)", task 108), which are not;
  - `lost`, with `why`: its only fights were lost and no way led back in ("its only fights were lost: Fight 5× Sandwarden — …"):
    not blocked, no strike — the brake's count goes on in the next trip;
  - `noslot`: it ended with no unit because the bank had no slot: not blocked, no candidate for its character for 10 min
    or until the bank or its bag changes;
  - `dropped`, with `why`: a take-over, a hand-back, a party joined ("joins the party vs lich") or the raid's pull ("called
    to the raid (enchanted_fairy)");
  - `gone`: its items were gone at boot;
  - `braked` (task 025), with `why`: the brake or the gate ended it (`<monster>: forecast 75%, won 0 of 3`, or the gate's
    "forecast N% at the gate … below the floor"); the monster is blocked for the character already (a `block` record);
- `fight` (task 025, a step whose items fought): `fights`, `wins`, `losses` (the meter's), `p` (the forecast's win rate of
  the step's set, `Step.fight`), `pWon` (wins ÷ fights), `sec` (the forecast's expected seconds a win, the walks to the
  bank left out) and `secWon` (the step's running seconds ÷ its wins: everything it did, walks and bank trips in);
- `partial`: it was re-attached after a restart, so its meter holds only what this run saw;
- `m`: the meter (below) for what the step's own items did, and nothing that an interrupt inside it did. `wall − m.s` is
  the time in interrupts, plus the moment from the decision to the first action;
- `fed` (S10-03, a kill step not a party's): `rest` (its seconds of rest), `eat` (the units it ate), `short` (a food it was
  sent with that it withdrew less of than planned while the bank held too little: left out when none);
- `party` (S10-03, a party's step): `waited` (member → the seconds this member waited for it, `queue.ts runParty`) and
  `for` (why, for the longest: that member's queue note, "inside <its interrupt>", "the leader's fight" or "not ready").
  The meter is unchanged: a member's wait is its `wait`.
```json
{"t":"2026-11-21T01:50:40.300Z","run":"tdhi","k":"end","who":"Fourth","key":"src:ash_wood@Fourth#1","units":104,"of":104,"wall":2439,"ran":2431,"plan":2410,"how":"done","m":{"s":2438.6,"by":{"bank":9,"walk":85,"gather":2246,"wait":98.6},"n":{"withdraw_item":1,"deposit_item":2,"movement":4,"gathering":104},"got":{"ash_wood":104,"sap":3},"dep":{"coal":178},"xp":{"woodcutting":2912}}}
```

### `sample` and `slow`: what a step's end measured (`planner.ts addSample`)
- `sample`: `who`, `key` (`gather:<node>`, `kill:<monster>`, `craft:<code>`, `level:<lane>:<L>`, `task`, `task:items` — an items step's
  seconds a task done), and:
  - `s`: this step's seconds a unit (a level's in seconds too);
  - `units`;
  - `n`: the samples so far; `mean`: their mean;
  - `est`: the model's own estimate.
- `slow`: the first time the mean passes twice the estimate. Keys: `key`, `mean`, `est`.
```json
{"t":"2026-11-21T02:38:45.110Z","run":"tdhi","k":"sample","who":"First","key":"craft:hardwood_plank","s":29,"units":29,"n":3,"mean":24,"est":5}
{"t":"2026-11-21T02:38:45.110Z","run":"tdhi","k":"slow","key":"craft:hardwood_plank","mean":24,"est":5}
```

### `block`, `flap`, `nostep`, `defect`, `wedge`, `stopped`: the planner's defensive lines (`planner.ts`); `hang`: the supervisor's (`main.ts`)
- `block`: a target is blocked for a character (`blockStep`). Keys: `who`, `target`, `key` (the step), `until`, `why`, and `strikes` (the blocks in a row).
  The third strike blocks it for everyone (`all: true`) until the next UTC day or a level-up of `lanes`.
- `flap`: the brake (`start`). Keys: `who`, `target`, `n` (starts in 10 min), `until`. The ceiling has no `target`; it has `targets` (how many were held) and `keys` (the recent starts). Task 017: `spin: true` — past the ceiling the last steps ended at once (every item skipped), and the next decision waits a minute (`until`).
- `nostep`: no decision could be made — a bank wait, or a throw that left no step, the fallback after a defect's too. Keys:
  `who`, `why` (the exception's message); `until` when it waits for the bank (every step left ended `noslot`: the latest
  time of its next decision); `stack` (its frames, the paths cut to `src/…`) the first time a message is seen in an hour,
  with `n` the repeats since the stack before.
- `defect`: a decision while a step item is queued; or (task 087) an event's fight that waits with nobody asking, once a
  UTC day an event (`who` empty, `what` "event <code>: the <monster> waits for: …"); or (S10-07) `stage.json`'s `engine` naming
  no core, once a read of the file (`who` empty, `what` "stage.json engine <name>: not a core, s9 plays"; `state/stage.ts`);
  or (task 120) a throw in a decision, once an hour a hero and target — `target`: a target's key (its scoring threw: left
  out, the rest ranked), "the decision" (it threw whole: the hero took the fallback after a defect) or "the decision's
  notes"; `what` "<target>: <error>", `stack`, `n` (the repeats since the record before). Keys: `who`, `what`.
- `wedge` (task 120): no owned hero acted for 20 minutes while the game answered and no known wait explained it — the
  service exits 4 and is restarted (`planner.ts watchdog`). Keys: `who` (`[{who, since, last}]`: each owned hero, its last
  action, its last `nostep` or `defect` message), `exit`.
- `hang` (task 126): the run before hung — no beat reached the supervisor for 3 minutes, so it looked at the process,
  killed its tree and restarted it (`scripts/serve.mjs`); this run writes the record at its boot. Keys: `beat` (the last beat,
  none if it never beat), `hung` (that run's id), `who` and `since` (when the last beat was a decision's start: the hero and
  its time), `stack` (the look's file, `logs/hang/<stamp>.txt`), `top` (its "the loop:" line: the innermost function every
  sample holds, and its source line), `look` (with no `top`: how the look ended), `killed`.
- `stopped`: the heartbeat found an owned queue with items stopped, and started it. Keys: `who`, `head`.
- Task 025: a fight block — `target` `kill:<monster>`, `who`, `until` (24 h), `why` (the brake's "forecast 75%, won 0 of 3",
  or the gate's refusal), `level` and `set` (the combat pieces worn, sorted: `bis.ts fightSig`). It holds until the 24 h
  pass or the character's level or set changes (the core: `reach.ts braked`; the executor: `exec.ts fightBlocked`). No
  strike: "not a safe win", three times running, is gone. Written by `planner.ts setFightBlocks`'s hook, for an owned
  character only.
```json
{"t":"2026-11-21T02:33:24.700Z","run":"tdhi","k":"block","who":"Third","target":"ach:alchemist:2","key":"ach:alchemist:2@Third#1","until":"2026-11-21T08:33:24.700Z","why":"no Nettle Leaf (need 2) for Health Splash Potion in bag + bank","strikes":1}
{"t":"2026-11-21T03:10:00.000Z","run":"tdhi","k":"flap","who":"Fifth","target":"src:ogre_skin","n":6,"until":"2026-11-21T03:40:00.000Z"}
```

### `tick`: a meter so far (S10-03; `planner.ts meterTicks`, `src/lib/journal.ts meterPeek`)
Every 15 minutes of a running step and of an open interrupt (from its start; from the boot for one re-attached), an owned
character's bucket as metered so far, its open slice to now, read without cutting it — none while it did no action since its
last tick. Keys: `who`, `key` (the bucket: `pl:<step key>`, `pl:int:<cls>:<what>`), `m` (the meter's shape, below).
A restart loses only what came after a bucket's last tick: a reader adds, to a re-attached `end` (`partial`) or `int-end`, the
last tick of each earlier run inside its span — `scripts/journal-read.mts withTicks`, which the digest and
`scripts/season/hours.mts` read the meters through.
```json
{"t":"2026-01-15T12:50:00.000Z","run":"1x1x","k":"tick","who":"Pia","key":"pl:ach:chicken_hunt:0@Pia#1","m":{"s":900,"by":{"fight":732,"rest":140,"wait":28},"n":{"fight":22,"rest":5},"won":22,"got":{"raw_chicken":11,"feather":3,"egg":2}}}
```

### `spin`: a loop no meter sees (S10-03; `src/lib/journal.ts`, at the echo)
Two actions (the cooldowns' reasons) alternating 20 times running in one bucket with no unit between them (no fight, gather,
craft or recycle): `who`, `key` (the bucket; left out when no planner item is the head), `actions` (the two, sorted), `n` (20).
Once a loop, with the raw line "spin <who>: a / b ×20 running with no unit (<key>) — nothing stops it here". Nothing stops it.
```json
{"t":"2026-01-15T12:02:02.900Z","run":"up5m","k":"spin","who":"Pia","actions":["deposit_item","withdraw_item"],"n":20}
```

### `held`: a purchase a cap or a reserve held back (S10-03; `src/state/market.ts held`)
`who` (the deciding character; left out for the fleet's: the expansion), `code` (the item; for `goldDay` the refused step's
target; `expansion` the bank's next), `gold`, `by`, `why`. Once a (`code`, `by`) a UTC day (the day's records read once, so a
restart writes no second one), again when its gold moves by more than a tenth. Written where the hold is already said:
- `goldDay`: the day's ceiling refused a decision's step (`dayRefused`, the line "— not taken: <target> (<gold> gold)");
- a wanted line (`noteOffers`, the market's rule 4), by its why (`heldBy`): `market` (a purchase's cap, the day's purse),
  `goldDay`, `reserve:<name>` (the first reserve it would not cover), `floor` (the bank's floor with the fares), `worthFloor`;
- `expansionCap`: the next bank expansion's reserve line, above its cap (`noteReserves`).
```json
{"t":"2026-01-15T13:41:00.000Z","run":"hs4y","k":"held","who":"Jo","code":"ach:made_up_palm:0","gold":2000,"by":"goldDay","why":"the day's gold: 2,000 of 3,000 spent — not taken"}
```

### `int` and `int-end`: an interrupt (`planner.ts interrupt`, `intsOver`)
- `int`: `who`, `cls` (`group`, `event`, `merchant`, `bank`, `offering` or `claim`), `what` (the day, the spawn key, `expand<n>`…), `items` (their texts).
- `int-end`, when its items are all gone:
  - `how`: `done`, or `removed` with `why` (an item paused and was removed: "<item>: <error>");
  - `s`: seconds from issue to end. This includes waiting out the step's action in flight when it was issued;
  - `partial`: it was queued at boot;
  - `off` (an offering interrupt only): `done`, the categories completed today, and `open`, every other category of the day with the item's own reason ("can't get 1× Iron Axe"), or "accepted, not completed", or "not accepted";
  - `m`: the meter for the interrupt's own items.
```json
{"t":"2026-11-21T00:05:00.020Z","run":"tdhi","k":"int","who":"Second","cls":"offering","what":"2026-11-21","items":["Today's seasonal offerings"]}
{"t":"2026-11-21T00:31:12.900Z","run":"tdhi","k":"int-end","who":"Second","cls":"offering","what":"2026-11-21","how":"done","s":1572,"off":{"done":["combat","cooking"],"open":{"weaponcrafting":"can't get 1× Iron Axe"}},"m":{"s":1540.2,"by":{"fight":420,"rest":310,"bank":33,"walk":190,"craft":15,"other":12,"wait":560.2},"n":{"fight":14,"rest":14,"offering":4,"movement":9,"withdraw_item":3,"deposit_item":2,"crafting":1},"won":14,"got":{"raw_chicken":6,"feather":2}}}
```

### `event`: the planner's verdict on a spawn (`src/state/eventorders.ts reactToEvents`)
There is one record per spawn, and another only when the verdict changes: a member joins, or nobody is free and then someone is. The same members in another order is not a change.
- `key` (`code@created_at`), `code`, `at` (`[x, y, layer]`), `until`;
- `verdict`: the Fleet panel's text, e.g. "Second: fight until the event ends" or "nothing to do — nobody needs it";
- for a monster or resource spawn with owned characters:
  - `line`: the `plan: event` line;
  - `members`: `[{who, why, take}]`;
  - `joined`: who joined at this poll.
```json
{"t":"2026-11-21T01:12:12.300Z","run":"tdhi","k":"event","key":"full_moon@2026-11-21T01:05:44.000Z","code":"full_moon","at":[10,-3,"overworld"],"until":"2026-11-21T02:35:44.000Z","verdict":"Second: fight until the event ends","line":"event full_moon at (10, -3) until 02:35Z — demand: …","members":[{"who":"Second","why":"≈60 kills (1.3 h)","take":{"minor_health_potion":100,"small_health_potion":100,"cooked_trout":72}}]}
```

### `bank`: every `plan: bank` line, with its numbers apart (`planner.ts bankCheck`, `bankLine`, the hook; `src/state/queue.ts` `expand`; `src/state/loopkit.ts`)
- `what`, one of:
  - `boot`: the boot line, with `outdated` (code → copies) while fewer than `TIDY_BELOW` slots are free (40 since task 041; 15 before);
  - `refused`: `who` could not bank `codes`;
  - `buy`: an expansion is asked for, from `who` at `price`;
  - `bought`: `who` paid `price`, `slots` `[before, after]`;
  - `no-buy`, with `price` and `why`;
  - `stuck`, with `why` and `bags`;
  - `read`: the bank was read after a 462 (task 016, settled point 11).
- The numbers: `used` (codes), `slots`, `free`, `next` (the next expansion's price), `gold` (bank gold), `cap`.
```json
{"t":"2026-11-21T08:49:17.778Z","run":"lxra","k":"bank","what":"boot","used":106,"slots":110,"free":4,"next":28000,"gold":232916,"cap":60000,"outdated":{"copper_axe":9,"copper_ring":15,"wooden_shield":5,"iron_armor":8}}
```

### `ach`: an achievement (`planner.ts readAchievements`; `queue.ts` `claim`)
- Completed: `code`, `pts`, `total` (the account's points after it), `at` (the game's `completed_at`).
- A claim: `claim` (the reward's description), `who`, `items`, `gold`.
```json
{"t":"2026-11-21T10:02:31.400Z","run":"lxra","k":"ach","code":"intermediate_lumberjack","pts":5,"total":31,"at":"2026-11-21T09:58:02.000Z"}
{"t":"2026-11-21T10:04:10.900Z","run":"lxra","k":"ach","claim":"Achievement reward: Intermediate Lumberjack","who":"Fourth","items":{"small_bag_of_gold":1}}
```

### `level`: a character passed a level, any character (`src/lib/journal.ts meterEcho`)
Keys: `who`, `skill` (`combat` for the character level), `lv` (the new level).
```json
{"t":"2026-11-21T09:31:07.200Z","run":"lxra","k":"level","who":"Fourth","skill":"mining","lv":29}
```

### `spend`: a unit spent (task 017; `src/lib/journal.ts spent`, from the action's echo)
- `who`;
- `what`, one of `fare` (a transition's gold), `key` (the item a transition consumed), `coins` (a purchase paid in tasks coins), `gold` (task 021: a purchase paid in gold — the merchant interrupt's Lost World Maps, a shop's buy), `expansion` (a bank expansion's gold), `way` (task 072: an item's teleport used as the way into restricted tiles — the Enchanted Potion, `q` 1);
- `code` (`gold`, the key's code, `tasks_coin`, the teleport's code) and `q` (the quantity: the purchase's total price);
- `for`: the bucket the action belonged to — the step's `pl:<key>` or the interrupt's `pl:int:<cls>:<what>`;
- `via`: a transition's tile, or where a teleport was used (`<layer>:<x>,<y>`); `item`: what the coins or the gold bought.
- Task 032: `market` — a Grand Exchange purchase (`src/state/queue.ts` `ge-buy`, written when the purchase succeeds): `code`
  `gold`, `q` the gold paid, `item`, `units`, `price` (a unit), `ref` (the reference it was judged on), `order` (the order's id).
  Task 089: a bid's fill (the claim of its pending item) is one too, with `bid` true and no `ref`: its gold was counted in the
  day's purse when the bid was placed, so the purse leaves it out.
  Task 096: `raid` true on a purchase of the raid's kit decided by a step — outside the day's ceiling, counted apart
  (`src/lib/goldday.ts`).

### `goldday`: the day's ceiling refused its first candidate (task 096; `src/state/market.ts dayRefused`)
Once a UTC day, the first time `config.goldDay` refuses a candidate (a decision's step, a rune that pays):
`cap`, `spent` (the fleet's sum then), `raid` (the raid's, apart), `by` (the sum by kind), `first` (who and what:
"Fourth: the day's gold: 19,000 of 20,000 spent — not taken: ach:master_miner:0 (2,000 gold)").
```json
{"t":"2026-01-15T12:01:28.300Z","run":"6aux","k":"spend","who":"Wil","what":"fare","code":"gold","q":1000,"for":"pl:src:palm_wood@Wil#1","via":"overworld:2,16"}
{"t":"2026-01-15T12:00:58.350Z","run":"f0eu","k":"spend","who":"Cat","what":"coins","code":"tasks_coin","q":8,"for":"pl:mat:jasper_crystal@Cat#1","item":"jasper_crystal"}
{"t":"2026-01-15T12:00:08.200Z","run":"jur5","k":"spend","who":"Dan","what":"gold","code":"gold","q":75000,"item":"lost_world_map"}
{"t":"2026-01-15T14:52:56.650Z","run":"kbz1","k":"spend","who":"Pia","what":"market","code":"gold","q":30,"for":"pl:buy:copper_bar@Pia#1","item":"copper_bar","units":6,"price":5,"ref":5,"order":"o1"}
```
`npm run journal`'s `## Spent` table lists every `spend` record and sums them by `what` and `code`, so the merchant's gold shows there beside the fares and the coins.

### `sale`: a unit sold to a merchant (task 041; `src/state/queue.ts` `sell`, from the action's echo)
- `who`; `npc` (the merchant: `nomadic_merchant`, `gemstone_merchant`, …); `code` and `q` (the count sold in one `npc/sell`);
  `gold` (the echo's `transaction.total_price`); `for`: the bucket — the merchant interrupt's `pl:int:merchant:<event key>`.
- One record a sale call: an order of several codes, or a code sold in more than one bagful, writes several.
```json
{"t":"2026-01-15T12:05:42.150Z","run":"kyo5","k":"sale","who":"Pia","npc":"nomadic_merchant","code":"golden_egg","q":5,"gold":5000,"for":"pl:int:merchant:nomadic_merchant@2026-01-15T11:30:00.000Z"}
```

### `market`: the Grand Exchange said no, our bids and our offers (task 032, 089, 100; `src/state/market.ts noteOffers`, `src/state/queue.ts` `ge-buy`, `ge-bid`, `ge-sell`, `claim`)
- `what` `wanted`: a need that passes the market's rules 1–3 and fails only the purse (a purchase's cap, the day's gold, the
  bank's floor, fares and a due expansion) — once a code a UTC day: `who` (the deciding character), `code`, `ask`, `units`,
  `gold`, `saves` (the hours it would save), `for` (the parent's label), `why`, `order`;
- `what` `not bought`: the counter read the order again and refused — gone (404), another price, 434/435/436 or the bank short
  of the gold: `who`, `code`, `order`, `price` (the planned one), `why`. Nothing was bought; the step's deposit-all brings the
  gold back.
- Task 089, a bid (`docs/arch/planner/bids.md`): `what` `bid` — placed: `who`, `code`, `units`, `price`, `gold` (locked: it counts
  in the day's purse), `order` (its id), `for` (the step), `why`; `filled` — its units claimed from a pending item: `who`,
  `code`, `units`, `price`, `gold`, `order`, `pending` (the row's id); `cancelled` — taken back: `who`, `code`, `order`,
  `units` (its open ones), `price`, `gold` (back), `same` (placed the same UTC day: the purse gets it back), `why` ("raised to
  171", "… the need has closed …"); `not placed` — the exchange's refusal or another's bid above it now: `who`, `code`,
  `units`, `price`, `status` (the game's code: the code is not bid for for 6 hours), `why`.
- Task 100, an offer (`docs/arch/planner/bids.md`, "An offer"): `what` `offer` — a sell order placed: `who`, `code`, `units`,
  `price`, `gold` (units × price), `order` (its id), `for` (the step), `why`; `filled into` — sold into another's buy order: `who`,
  `code`, `units`, `price`, `gold` (to the pocket at once), `order` (the buy order's id); `sold` — ours seen at a market read with
  fewer open units or gone: `code`, `units`, `price`, `gold`, `order`, `left` (its open units now); `not offered` — the exchange's
  refusal, the bank short or no price at the exchange: `who`, `code`, `units` (the step's not sold), `min`, `status` (the game's
  code: the code is not offered for 6 hours), `why`; `taken back` (task 102) — a stale order of ours taken back (its units to the bag):
  `who`, `code`, `units`, `price` (ours), `order`, `why` (the step's). An offer step's `step` record and these space the next by an
  hour; the `sold` records of three days give each order of ours its last sale (`Market.soldAt`).
```json
{"t":"2026-01-15T14:52:56.650Z","run":"qptd","k":"market","what":"not bought","who":"Pia","code":"copper_bar","order":"o1","price":5,"why":"the order asks 9 now, 5 was planned"}
{"t":"2026-01-15T13:26:31.000Z","run":"t6v9","k":"market","what":"not placed","who":"Pia","code":"lizard_skin","units":8,"price":158,"status":433,"why":"the exchange answered 433 (You cannot create more than 100 orders at the same time.)"}
```

### `outlook`: a run of the outlook ended (task 019; `src/state/outlook.ts`)
The service's child process played the World forward (`src/plan/planner/road.ts`); one record a run that ended (the examples are the harness's fake runner, `scripts/scenarios/outlook-service.mts`), none for a
run killed because a newer one started (a change of the config or of the stage file).
- `from`: the World's time it was played from;
- a whole road: `until` (played to: the service's horizon — the deadline since task 020, 21 days before; `HORIZON_DAYS` in `src/state/outlook.ts`), `sec` (the child's seconds), `points` (the account's
  then), `expected` (at `until`, by the model), `next` (the next ten completions: `code`, `at`);
- a failed run: `failed`, the reason (the child exited early, printed a line that is not the road's, could not start, or
  was killed after 90 minutes — 30 before task 030). A raw line `outlook: failed — <reason>` goes with it.
```json
{"t":"2026-01-15T12:07:00.000Z","run":"7wu9","k":"outlook","from":"2026-01-15T12:02:00.000Z","until":"2026-02-05T12:02:00.000Z","sec":300,"points":0,"expected":5,"next":[{"code":"chicken_hunt","at":"2026-01-15T14:02:00.000Z"}]}
{"t":"2026-01-15T12:15:12.000Z","run":"7wu9","k":"outlook","from":"2026-01-15T12:14:12.000Z","failed":"the child exited with 1 before the road was whole: made up: it died"}
```

### `loss`: a fight was lost (task 025; `src/state/exec.ts fightRound`)
Any character's, written when the fight's echo says `loss`. A lost fight is an outcome: the item goes on — at (0, 0) on the
overworld with 1 HP (as play shows: every loss since 11-19), recover, walk back, fight — unless the brake ends it.
- `who`, `monster`, `set` (the codes worn), `p` (the gate's rolled win rate of that set, three decimals), `hp` and `max` (the
  HP the fight started with, of its max), `turns` (the echo's), `drunk` (the worn stacks before less after), `item` (the queue
  item's tally key), `fights` and `losses` (the item's so far: the brake's count).
```json
{"t":"2026-01-15T12:00:20.050Z","run":"x2a1","k":"loss","who":"Ann","monster":"chicken","set":["copper_dagger"],"p":1,"hp":165,"max":165,"turns":6,"item":"pl:ach:made_up_chickens:0@Ann#1:1","fights":1,"losses":1}
```

### `miss`: play against the forecast, above the floor (task 052; `src/state/exec.ts fightRound`)
Once an item, when its losses are against the forecast by the brake's test (at least 3, and that many or more in that many
fights a chance below 5% at the forecast's mean p) but credibly above the floor (that few or fewer a chance below 5% at the
floor's loss rate, 1 − `minWin`): the step goes on, nothing is blocked. `who`, `monster`, `item` (the tally key), `fights`,
`losses`, `why` (the brake's "forecast 99%, won 49 of 52"), `floor`.
```json
{"t":"2026-01-15T12:23:46.800Z","run":"myeg","k":"miss","who":"Cy","monster":"green_slime","item":"pl:ach:made_up_slimes:0@Cy#1:1","fights":38,"losses":3,"why":"forecast 100%, won 35 of 38","floor":0.75}
```

### `delete`: a marked code deleted for good (task 063; `src/state/queue.ts` `delete`, at the action's echo)
`who`, `code`, `quantity` (the units deleted by that call).
```json
{"t":"2026-01-15T12:00:09.500Z","run":"x2a1","k":"delete","who":"Pia","code":"raw_chicken","quantity":108}
```

### `bag`: a bag of gold or gems opened (task 052; `src/state/loopkit.ts deposit`)
Any character's, at the `use` that opens it: one in its bag before a deposit, the bank's taken on a visit to the bank.
`who`, `code`, `n` (the units used), `gold` or `gems` (the effect × n).
```json
{"t":"2026-01-15T12:00:03.050Z","run":"x2a1","k":"bag","who":"Ann","code":"small_bag_of_gold","n":2,"gold":2000}
```

### `party`: a boss fought by the party (task 039c; `src/state/queue.ts runParty`)
One a fight, written by the leader when its `fight` with `participants` answers — so the planning chat reads 039's unread rules
from play: whether each member rolls the drops, what a member that falls in a won fight gets, the forecast against the turns.
- `boss`, `key` (the party's: every member's fight item carries it), `p` and `turns` (the plan's forecast: `party.ts partyPlan`),
  `gate` (the leader's gate before the fight: the party's rolled win rate on the sets as worn), `took` (the echo's turns),
  `result`; `members`, each its `name`, `xp`, `gold`, `drops`, `hp` (the echo's `final_hp`), `cd` (its cooldown, seconds, from
  its echoed character) and `at` (where it stands after: x, y, layer), `before` and `after` (task 071: its utility potions'
  stacks before the fight and after it, code → units). A loss is also each member's item ending (no `loss` record: the
  party ends at once, its boss blocked for each member).
- Task 071, a raid's fight: `raid` (its code) and `dmg` (the party's damage, from the leader's XP: `xp.ts raidDamage`; 0 for
  a loss, which gives no XP); a loss does not end the party (every member walks in again).
- Task 139, `wait`: the seconds from the slowest member's cooldown end after the party's last fight (a raid's first fight: its
  opening) to this fight's call, by the game's clock — `s`, `who` (the member whose last call ended last) and `by`: that
  member's calls in them by kind (`use`, `rest`, `top-up`, `way` — a walk, a withdraw on its way in —, `call`) and `lag`, the rest
  (the leader's look, its tick, an answer's way). None on a boss party's first fight.
```json
{"t":"2026-01-15T12:01:08.500Z","run":"wimv","k":"party","boss":"lich","key":"party:lich@Ann#1","p":0.99,"turns":67,"gate":1,"took":67,"result":"win","members":[{"name":"Ann","xp":0,"gold":0,"drops":[{"code":"life_crystal_shard","quantity":1}],"hp":3700,"cd":134,"at":{"x":9,"y":8,"layer":"underground"}}]}
```

### `raid`: a raid read or a raid window of ours (task 071; `src/state/raids.ts`)
- `what` `status`: a process's first read of a raid and each change of its status — `code`, `status` (the instance's:
  `active`, `finished_success`, …; `null`: none), `start`, `end` (the real end once ended, else the scheduled), `left`,
  `total`, `next` (the next opening).
- `what` `window`: after an instance of ours ended and its rewards were read — `code`, `start`, `fights`, `won`, `lost`,
  `dmg` (the won fights' damage), `xp` (each member's), `potions` (the units drunk), `tolls` (the entries' gold), `ways` (task 072: the entries by an item, by code), `parties`
  (task 132: the parties that fought, where more than one), `waited` (task 139: the sum of its fights' `wait`) and `fit` (the
  fights a loop with no wait fits: each party's first call at the opening, the next at its cycle — its call to the slowest
  cooldown's end — to the pool's end), `coins` and `bags` (the raid's coins — Enchanted, Sonnengott — and its
  bags of gold, small or not, in the pending rows and in a claim of the raid's rewards made before the read, "Raid … rewards - <its
  start> UTC"; the claim interrupt takes them).
```json
{"t":"2026-01-15T12:55:00.000Z","run":"rbtm","k":"raid","what":"window","code":"enchanted_fairy","start":"2026-01-15T12:20:00.000Z","fights":5,"won":4,"lost":1,"dmg":40000,"xp":{"Ann":3360,"Ben":3360,"Cy":3360},"potions":{"greater_health_potion":15},"tolls":30000,"coins":8,"bags":1}
```

### `rune`: the planner buys a healing rune (task 025; `src/state/planner.ts runeCheck`) or a party's rune (task 070; `partyRuneCheck`)
- `who`, `price`, `why` (`consumables.ts runePays`: the fight work it pays for — "Pig: 82 → 71 s a win with it (−13%)", or
  "crosses the floor with it", or "no XP monster is admitted without it; with it …"), `held` (the fleet's runes before it).
  The purchase itself is the merchant interrupt's `buy` (a `spend` record with `what` `gold`) and a `gear` item that wears it.
- A party's rune: `code` too, `why` "the party: <what it waits for>", `held` the bank's copies before it; the interrupt
  banks it (`deposit-all`) and the party's step wears it.

### `own`: a worker's own food credited (task 108; `src/state/planner.ts credit`)
- `who`, `code` (the cooked food), `q` (units credited), `why` ("its lone kills' drops" — a lone step's end, its raw drops
  as the food they cook into —, or "bought": a food purchase's interrupt end, what it banked), `held` (its units owed after
  it). No record for a debit: a step that takes it (its `step` record's `wd`).

### `stage`: the current stage changed (task 036; `src/state/stage.ts stageTick`, at a status), or a list of it (S10-03)
- `name`: the stage now in force (`stage.json`, CLAUDE.md "The stage"; `null`: none — no file, or every stage gone); `from`: the
  one before (`null` after a boot: the first record of a run names the stage in force); `fighters`: each fighter's combat level.
- S10-03 (F), a record with `field`: a re-read of `stage.json` changed a list or a number (`planner.ts`, at the read;
  `stage.ts stageChanges`), one record a field — `field` (a stage's as `<name> · <field>`: `achievements`, `pieces`, `crafts`,
  `gathering`, `train`, `short`, `merchant`, `alone`, `lone`, `party`, `bids`, `offers`, `buy`, `fighters`, …; the file's
  `drop`, `sell`, `cut`, `potions`, `noCookAhead`, `bank`, `budget`; `stages`: a stage or a line added or removed by name), `added`
  and `removed` (a list's codes, a record's keys), `from` and `to` (a number; a record's kept keys whose value changed; a list only
  reordered, whole). The run's first read is the base: a change while the service is down has no record. Its raw line:
  "stage: <field> changed +a −b".
- S10-22, a `"v": 2` file (`docs/arch/planner/stage-v2.md`): the stage in force's record carries `until` with how far in place of
  `fighters`; and from the plan's view of each decision's World (`state/stage.ts keepPlan`): `line`, `from` (the line's), `until`,
  `ended` (false: in force again) — a line ended; `aside` (`pieces · <type>`, `train · <craft>`), `what` — a row set aside, the
  engine's own there; `narrowed`, `hours` — narrowed again after so long. The run's first view is the base: each row standing set
  aside is recorded, nothing ended. Raw lines: "stage: line 1 ended — …", "stage: pieces · helmet set aside — …", "stage: train ·
  gearcrafting narrowed again after 6.2 h". Only the stage in force's record carries `name`.
```json
{"t":"2026-11-27T18:56:17.758Z","run":"nic0","k":"stage","name":"1: fighters to 35","from":null,"fighters":{"First":31,"Fifth":31}}
{"t":"2026-01-15T12:00:00.000Z","run":"nfg9","k":"stage","field":"1: to 50 · achievements","added":["amateur_alchemist"]}
{"t":"2027-01-04T09:12:00.000Z","run":"sb01","k":"stage","name":"to 20","from":"to 10","until":"every fighter at 20: First 10, Fifth 10"}
{"t":"2027-01-04T11:40:00.000Z","run":"sb01","k":"stage","line":"line 1","from":"chat 12-27: gudgeon heals 75","until":"the fleet's highest cooking at 20: Third 20","ended":true}
{"t":"2027-01-04T09:12:00.000Z","run":"sb01","k":"stage","aside":"pieces · amulet","what":"nothing listed in reach for First, Fifth: the engine's own"}
{"t":"2027-01-04T15:24:00.000Z","run":"sb01","k":"stage","narrowed":"pieces · amulet","hours":6.2}
```

### `leaders`: the day's read of the leaders ended (task 025; `src/state/leaders.ts`)
- `stamp`: the read's folder, `logs/leaders/<stamp>/` (`YYYY-MM-DDTHHMMZ`, the UTC start); `requests`: the requests made;
  `bytes`: their bodies' bytes; `seconds`: from the first request's start to the end; `status`: the first status that was
  not 200 (`null`: every one was; 429, a 5xx or 0 — no answer — ended the day's read; a 4xx did not).
```json
{"t":"2026-01-16T12:23:07.600Z","run":"u037","k":"leaders","stamp":"2026-01-16T1222Z","requests":53,"bytes":1272106,"seconds":67.6,"status":null}
{"t":"2026-01-17T12:22:11.700Z","run":"u037","k":"leaders","stamp":"2026-01-17T1222Z","requests":10,"bytes":120053,"seconds":11.7,"status":429}
```
Beside it, under `logs/leaders/`: every 200 body byte for byte in `<stamp>/` with report 024's file names, and
`requests.log`, one line a request: `<path> <status> <bytes> <iso start>`. `npm run leaders` builds `logs/leaders/base/` and
`logs/leaders/tables/` from them (024's tools, `docs/strategy/024/README.md`).

### `pause`, `hold` and `server`: errors
- `pause`: a queue paused on an error (`queue.ts runLoop`). Keys: `who`, `id`, `item`, `err`, `code` (the API's, when it was one).
- `hold` (task 065): an outage's hold of a queue (`queue.ts runLoop`: code 0 — the client's retries spent on the transport
  or a bad answer, or an answer with no echo — or ≥ 500 and no game code), written when its minute is over. Keys: `who`, `from`, `to`, `status` (the answer's code; 0: none).
- `server`: an unhandled rejection or exception (`src/server/main.ts report`), or (task 120) a timer's own catch, once an hour
  (`what` "timer <name>": the events' orders, the status, the market's read, a heartbeat check, …; `lib/journal.ts guarded`).
  Keys: `what`, `err` (the error's first line), `stack` the first time a message is seen in an hour (`n`: the repeats since).
```json
{"t":"2026-11-21T02:33:24.690Z","run":"tdhi","k":"pause","who":"Third","id":"pl:ach:alchemist:2@Third#1:3","item":"Craft 95× Health Splash Potion","err":"no Nettle Leaf (need 2) for Health Splash Potion in bag + bank"}
```

### `config`: the planner's config (`planner.ts setPlannerConfig`, `switchOn`, `priRead`)
- `patch`: a patch of the stored config as given (the scenarios'; no control writes one since task 109);
- or `key` (task 109): a key of the stage file's `priorities` whose value changed at a read of the file — `from`, `to` (as
  text), `by` (`stage.json`, or `the stored config` when the field no longer holds it);
- or `who` with `on: true` (taken over; `dropped`: the items dropped) or `on: false` (handed back).
```json
{"t":"2026-11-19T09:25:03.000Z","run":"ab12","k":"config","patch":{"on":{"First":true}}}
{"t":"2026-12-14T15:00:02.000Z","run":"ab12","k":"config","key":"priorities.goldDay","from":"30000","to":"25000","by":"stage.json"}
```

## The meter

The meter is `src/lib/journal.ts` (`meterStart`, `meterEcho`, `meterCut`), called by `act()` in `src/api/actions.ts`,
the one place every action's echo passes. It counts for every character; only the planner's records read it.

- **The slices.** An action's slice runs from its request to the character's next request, or to the cut. It belongs to
  the bucket the head item names at the request: `pl:<step key>` or `pl:int:<cls>:<what>`. The planner cuts a step's
  bucket at its `end` and an interrupt's at its `int-end`.
- **The groups.** The echo's `cooldown.total_seconds` goes to the group of its `cooldown.reason` (the API's `ActionType`):

  | group | reasons |
  |---|---|
  | `fight` | fight, raid_fight, multi_fight |
  | `rest` | rest |
  | `eat` | use |
  | `bank` | deposit_item, withdraw_item, deposit_gold, withdraw_gold, buy_bank_expansion |
  | `walk` | movement, transition |
  | `gear` | equip, unequip |
  | `gather` | gathering |
  | `craft` | crafting, recycling |
  | `trade` | buy_npc, sell_npc, the Grand Exchange's |
  | `task` | task |
  | `other` | anything else: offering, claim_item, delete_item, give_* |
  | `wait` | the slices less the cooldowns: request latency, 499/461 retries, an outage hold, the runtime's own time between two actions |
- **`s`** is the seconds metered, `Σ by` (wait included). A cut inside a cooldown (a removed interrupt, a take-over)
  counts the cooldown whole, so `wait` is never below zero.
- **Counts.**
  - `n`: actions by reason.
  - `won`, `lost`: fights.
  - `xp`: by skill, from the character before and after the action (`combat` = the character level).
  - `got`: a fight's drops and a gather's items.
  - `made`: what a craft made and what recycling gave back.
  - `used`: `use`, which is food.
  - `drunk`: the worn utility stacks before a fight less after it. The echo's `characters[]` carries the stacks.
  - `dep`, `wd`: deposited and withdrawn by code, `gold` for gold.
  - `gin`, `gout`: the character's own gold in and out. Bank gold moves are `dep` and `wd`; a sale on the exchange (a fill of a
    buy order, the claim of a sold order's gold: task 100) is no `gin` — the measured income leaves it out.
- **A party's fight.** The leader alone acts; its echo carries every member, so each participant's share is metered as its
  own fight under its own bucket (the bucket its head item names at the echo: the party's step, or a spawn's party's trip) —
  its cooldown in `fight`, `won`/`lost`, its drops, `drunk`, `xp` (and its `level` record), its gold; a member's `wait` is the
  slack (the walk's wait for the others, the leader's gate), never the fight. The page's and the digest's waiting read it so.
- **Refused actions are not counted.** An action the game refuses (an error) has no echo: the meter counts nothing for
  it, and its time is `wait`.
- **A restart.** The meter is in memory, so a restart loses what was metered since the bucket's last `tick` (S10-03: every
  15 minutes). A step or interrupt re-attached at boot says `partial`; its whole meter is its end's and the last tick of each
  run before it (`scripts/journal-read.mts withTicks`).

## The status (`logs/status.json`)
Written by `planner.ts statusNow`:
- `t`, `run`, `commit`, `branch`, `dev`, `up` (since when the run is up);
- `points`: the account's, from the last achievements read;
- `bank`: `codes`, `slots`, `free`, `gold`, `next`;
- `chars`, per character:
  - `owned`, `lv`, `skills`, `gold` (task 065: its own purse);
  - `at`: `[x, y, layer]`; `hp`: `[hp, max]`;
  - `step`: `key`, `as`, `rule` (task 065), `why`, `since`, `units` (done), `of`, `h`, `ran`;
  - `head`: the queue's head; `note`; `running`; `error`;
  - `stood` (task 120): an owned hero with no step for 30 minutes — `since`, `why` (its last `nostep` or `defect` message);
- `blocked`: `[{k, until, why}]`;
- `events`: the live events, `[{code, at, until}]`;
- `market` (task 032): `day` (UTC), `spent` (the gold the day's purchases took), `budget` (`config.market`: `day`, `piece`),
  `buys` (the day's purchases: `t`, `who`, `code`, `units`, `price`, `ref`, `order`), `wanted` (`code`, `ask`, `units`, `gold`,
  `saves`, `for`, `why`);
- `gold` (task 096): `day` — `cap` (`config.goldDay`; 0: no ceiling), `spent` (the day's gold of the fleet's own decisions,
  every channel), `left` (null with no ceiling), `by` (the sum by kind: `fare`, `market`, `gold`), `raid` (the
  raid's, apart), `expansion` (a bank expansion's, apart: task 095), `backpack`, `stage`; S10-22: `all` with a v2 budget's `day`
  written — `cap` that day, `spent` one sum with `raid`, `backpack` and `stage` inside (`docs/arch/planner/stage-v2.md`);
- `raids` (task 071): each raid read — `code`, `next`, `status`, `start`, `end`, `left`, `total`, `spent` (this window's entries);
- `stage` (task 036): the Stage card's object (`state/stage.ts StageView`, `docs/arch/planner/stage.md`) — its `pieces` (`code`,
  `worn`, `bank`, `asked`, `waits`, task 065: `hand`, the handover's words) and (task 065) `asks`, the tools and bags the road
  asks (`code`, `kind`, `for`, `waits`); S10-22, a v2 file: `plan`, the plan's view of the last decision's World (`stage`, `lines`,
  `aside`, `budget`: `plan/planner/view.ts PlanView`) and `ended`, the lines that ended this UTC day;
- `last`: the last `pause` and `server` record of this run;
- `outlook` (task 019): `at` (the World's time of the last whole road), `expected`, `sec`, `state` (`idle`, `running`,
  `failed`).

It is about 1 kB a character: 5–6 kB for the fleet.

## The snapshot (`logs/world/<day>.json`)
Written by `planner.ts snapshotOf`:
- `t`, `run`, `commit`;
- `world`: the `World` as `decide()` reads it (`worldOf`): the characters, the bank's items, its gold and slots, the next expansion, the achievements with their progress, the live events, the steps in flight, `costs`, `blocked`, the merged config, the favors, the bags; task 032: `market` (the last read's sell orders, the references, the day's gold spent) once the market was read;
- `bankDetails`;
- `offerings`: today's offerings cache;
- `planner`: `current`, `costs`, `blocked`, `strikes`, the config `patch`, `offered`; task 109: `priorities`, the stage file's
  field as read (`npm run outlook` puts it over the patch).

It never holds the token. A World taken from `world` alone gives every character a decision
(`scripts/check-planner.mts`, on `scripts/fixtures/world-2026-11-20.json`). The fixture, five characters with the
account's achievements and a bank of 102 codes, is 51 kB; the steps in flight, `costs` and the offerings add a few kB.

## The reader

```
npm run journal -- [--from <ISO>] [--to <ISO>] [--dir <dir> | --file <file.jsonl>]
```

It reads the journal and never writes. By default it reads the last 24 hours of `logs/journal`. It prints markdown
tables:
- the restarts;
- per character, the steps in order;
- blocks, flaps, no step, defects, stopped queues, pauses and removed interrupts;
- the interrupts;
- lost fights;
- the samples against their estimates;
- where the time goes (the meter's groups, in percent);
- the kill steps' planned potions and food against what they did;
- the events and the spawn ratio, beside `SPAWN_LOG`;
- levels, achievements, the bank;
- what was spent (task 017: the `spend` records, and their sums);
- the outlook's runs (task 019: when, from which World, expected, seconds, the next three completions);
- the config, server errors.

Try it on the fixture: `npm run journal -- --file scripts/fixtures/journal-2026-01-15.jsonl --from 2026-01-15T00:00Z`.

## The market (`logs/market/<day>.jsonl`, task 017)

`src/state/market.ts` reads `GET /grandexchange/orders` (every page; a public data endpoint, the docs' `data` bucket of
200 a minute and 2,000 an hour per IP) at boot and then every 10 minutes, every 20 when the orders take more than 10
pages of 100. Nothing reads it back: the planner does not use the market, and nothing is bought or sold. A line:
- `t`, `run`; `n`: the orders; `pages`;
- `full: true` on the first line of a run and of a UTC day: `c` holds every code;
- otherwise `c` holds only the codes whose numbers changed since the last line, and `gone` the codes no order names any more;
- `c`: code → `[ask, at ask, on sale, sells, bid, at bid, wanted, buys]` — the lowest ask, the quantity at it, the whole
  quantity on sale and the number of sell orders, then the highest bid, the quantity at it, the whole quantity wanted and
  the number of buy orders (`null` and zeros: no order of that side).

A failed poll writes nothing. The reader:
```
npm run market -- [--from <ISO>] [--to <ISO>] [--code a,b] [--all] [--dir <dir> | --file <file.jsonl>]
```
per code over the window: the lowest ask (first, last, lowest, median, highest), the quantity on sale and the highest bid
at the end; by default the potions and food with a recipe and their ingredients; beside each, from the day's snapshot,
the fleet's own seconds a unit and what a fleet-hour of that making costs at the last ask. Try it on the fixture:
`npm run market -- --file scripts/fixtures/market-2026-11-21.jsonl`.
