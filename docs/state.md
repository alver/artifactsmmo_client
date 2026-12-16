# State — what a fresh planning chat reads first

The planning chat's file, ≤ 150 lines and 10,000 characters: what no longer holds is deleted here, not kept.

## The goal
- The client plays the season by itself (Alex, 11-18); the season holds 210 points; member-only rewards don't matter.
- The working target is the most points by the season's end; the working deadline is 2027-02-24 (11-18).
- Levels first (Alex, asked 11-22, decided 11-27 — decision 89): the characters are levelled the way the board's
  fleets did; achievements are taken on the way where the level allows — "better lose a week, then fly there in two
  hours".
- The target (Alex, 11-28): the whole group at 50 in every category — combat and the eight skills — then the
  achievements.
- The road (`docs/season-plan.md`): stages 1–4 take the fighters 31 → 35 → 40 → 45 → 50; stage 5, at the cap: the
  crafts to 40 and the level-40 kit, then the elites, the lab and Rosenblood; the crafts 40 → 50 beside it, the
  level-50 resources after (Alex, 12-04).
- One planner decides what the fleet does next and moves on by itself; nothing is played by hand (11-18, 11-25).

## How we work
- Planning happens in the desktop chat, work in Claude Code. One topic a chat; a topic stays in its chat while it
  lasts (Alex, 11-27).
- The chat writes task files into `tasks/`; Claude Code runs one task, writes `tasks/NNN-name.report.md` and its row
  in `docs/tasks.md`; the report is discussed in the chat; then the next task is written.
- Claude Code makes every commit (leftovers too), one task at a time, and never writes the next task.
- Alex is asked only what is his: what the game is played for, what is spent, what is deleted for good. Technical
  choices and estimates are settled in the chat; a report's "Decisions for Alex" that are not his get their default.
- Questions to Alex are in one place: "Waiting for an answer" below.
- Alex cannot re-check the chat's calculations: what the board's accounts did is the check (11-27).
- Alex restarts the service himself (`npm start`); the chat tells him each time one is due — after a task that changes
  the engine (`src/`) is accepted.
- The working rules for Claude Code are in `CLAUDE.md` ("Working rules"): only this directory changes, scratch in
  `D:\Temp`; the live service is not started, stopped or restarted, nothing built into `dist/` or written under
  `logs/`; no request to the game unless the task allows it; the chat's files are read, not edited; commits staged
  by path, pushed to `origin/rework`, never `main`; no new dependency; English. A task's "Rules" names only its own
  rules and what it lifts.
- A task file's "Read first" names files of `docs/arch/` and reports; its gate ends "the reference follows:
  <the files of `docs/arch/`>; `check-docs` green". A report: Summary (with whether a restart is needed) · Decisions
  for Alex · How Alex verifies · Files.
- Alex's computer is strong: a task may run many processes in parallel.
- The chat reads the service's state from a copy: `.ammo/storage.db` and `.ammo/storage.db-wal` copied, opened with
  sqlite (never in place); table `nodejs_webstorage`, UTF-16 keys `ammo:v1:state`, `ammo:v1:planner`,
  `ammo:v1:simdev`. `ammo:v1:token` is never printed or copied.
- Nothing is handed to Alex to do by hand except what only he can do in the game's UI.

## Where things are
- `docs/season-plan.md` (the chat's): the stages, the fleet's shape, the daily log; its § 8 is the engine's road, what
  the engine still lacks, by package.
- `stage.json`: the stages as data, re-read by the service when it changes (no restart). `stages`, `potions`,
  `noCookAhead`: the planning chat's; `sell`, `cut`: the gold chat's (tasks 040, 041). The service only reads it.
- `docs/decisions.md` (the decisions in force, by subject) and `docs/parked.md` (what is known and waits, by area):
  the chat's. `docs/tasks.md`: a row a task, Claude Code's. `tasks/`: the task files and their reports.
- The fleet, read by the chat: `logs/digest/<day>.md` and `logs/digest/days.md` (a day of the journal in one small
  file, written hourly; `docs/digest.md`); `logs/status.json` (the run, its commit, up since, the stage, the bank, the
  market); `logs/board/derived/summary.json` (the board in one file; its page `logs/board/view/index.html`); the
  storage's copy (above); a night's detail in `logs/journal/<day>.jsonl` and `logs/raw/<day>/<hour>.log`; the
  catalog in `public/data/` (`items.json`, `npc_items.json`, `monsters.json`: recipes, buyers, drops).
- The code: `CLAUDE.md` (the rules and the map) and its reference `docs/arch/README.md`.
- `docs/archive/rework-2026-11-30.md`: the old notes, not kept — a decision's text and reasons by its number.

## Now (2026-12-16, 10:30 UTC)
- `origin/rework`: 113 is live (`fe38192`, run `jt4c` since 12-15 10:02 UTC; the five running, no block on
  12-16); `stage.json` holds `priorities`. 96 points (life_lover, gourmet_chef, eat_the_forbidden_fruit done);
  the bank 190 slots, 33 free; gold ~396k, +75k a day; the next expansion 448,000, above the cap.
- **Backpacks for First and Fifth** (Alex, 12-15): the merchant's 50,000 each, outside the day's gold (113, live);
  not bought by 12-16 (no Nomadic Merchant yet).
- **The fleet**: First and Fifth 50; Second 48 (its lone fights); Fourth 42; Third 36 (the kitchen: its fallback
  is the fighters' fish, 12 h of 12-15, so no lone fight until 115).
- **The fisherman's two are listed** (12-16, on Alex's question; 106 B: +4 for 57 h of Third, ~50,000 of
  fares): Third sailed 11:30 UTC (58 caught by 12:00); the swordfish's cook is blocked to 17:29 (tried
  before a fish).
- **The crafts**: gearcrafting 50 (12-15); weaponcrafting 46 since 12-13 (the Mithril Axe, Dark Essence the neck);
  jewelrycrafting 43 (the Mithril Ring: Bat Hearts and Mithril Ore the necks, ~28 days at the pace).
- **The stage's lists**: `party.third` `["Second", "Fourth"]`, `raidThird` Fourth; master_miner (4,557 of 6,000),
  adamantite_mastery, shining_secrets, the_worm_turns and around_the_world (4 of 6); `alone.grimlet`,
  `alone.sea_marauder`. Off stage 5: two master_ (lumberjack, alchemist), the skins' and horns' bids.
  `drop` lost red_cloth on 12-14 (a fourth Cultist Cloak asks it).
- Alex's numbers are `stage.json`'s `priorities` (a day's gold 30,000, the market 25,000, an expansion at most
  250,000), changed on his word only; a control ever needed is a field there (Alex, 12-14).
- The exchange: the capes sell at 56 (163 left); the gold bars and bones stand stale. The bank watch is paused.
- **110**: a spawn is used whole (a farm's member goes, a short stack is dry, one sailing again after a loss; the
  workers after the fighters); a worker at the cap takes the capped fighter's kill rules; a listed `use` food is
  the kitchen's need, eaten first.
- **112**: a party goes to an event's boss (the Duskworm, `out_of_the_ground`, ≈ every 56 h, the next ≈ 12-16
  21:30 UTC: First, Fourth, Fifth, 100%); a spawn's belt is laid up an hour at a time for a listed count; a party
  member's fight is metered as its own. The gate costs the worm, 2–7 days and Third's 250 h: not listed.
- Seen 12-15, not repaired: the farm pulled Fourth five minutes after its fare to the island (2,000 for
  nothing); the Goblin Priestess's farm lost 6 of 13 at a forecast of 79% (the brake).
- Not repaired, older: a kill step's hours carry the potions' chain (094); a raid step ended empty is blocked 6 h
  (098); a delete's "frees" can count a slot a running step holds (101).

## Next
- Watch: tonight's `out_of_the_ground`; the Rosenblood farm with no potion (76%, 12-16 11:01); the backpacks.
- **The gate** (7) is not listed (Alex, 12-15: ok) — asked again once the worm is won and Second and Fourth
  are 50. The empress (sands_of_power 3, around_the_world's last kill) asks the 50s' kit (111 C.4).
- **The island's bank is open**: the lumberjack's two go on the list once weaponcrafting is 50 (52,708 of
  fares before, 2,024 then). The alchemist's and the portal are left out (106).
- **The second raid** (114, 12-16; king_of_the_sun 5, ultimate_rune 4): in the sim one Fire Shield opens it
  (91–93%, two auras), but an entry and each re-entry takes a `sonnengott_key` a member — the Baby Red Dragon's, 1
  in 40: 40–55 h of potions a key, the 9 points are 1,600–3,500 fleet-hours. Put off
  (Alex, 12-16) until the level-50 kit cuts the dragon's potions.
- **What hangs, what gold buys** (Alex, 12-16): task 116 is written, not run (read-only) — master_miner stands at
  4,557 behind the ring's ore; the portal's obsidian is ~143,500 gold; potion_brewer, the teleports, the lumberjack.
- **Third's combat** (Alex, 12-16: bit by bit): task 115 is written, not run — a stage's `lone` `{ "Third": 4 }`,
  hours a day of its lone fight in its fallback's place; the chat writes the field after 115's restart.
- After them: at the cap the stage's `pieces` asked for themselves (080's decision 1), the raid's coins in the
  forward model (the fabric, the rune at 150); `RAID_WAYS` and the members' bags (082.1); the small pearls
  traded for perfect pearls.
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold; 080.4. Else: `parked.md`.

## Waiting for an answer
- Asked 12-16: gold for points (the portal's obsidian, ~143,500 for 2)?
- 12-16 (Alex): the Sun's raid put off; Third is levelled bit by bit (an hour of its fish saves the eaters about an
  hour of rest: the fighters rest for its lone hours; no bids for raw fish — none stands on the exchange).
- 12-15 (Alex): the backpacks (113); the gate not now. 12-14: a spawn's take has no cap of its own; the workers'
  food bought inside the day's ceilings; the page's controls out (109). 12-13: the ring's road; the bank watch
  paused; the farm's potions bought.
- Earlier: `docs/decisions.md`.
- 082's decisions are the chat's: 1 — `RAID_WAYS` stays 6 until the windows are read; 2 — no plan without a short
  potion is searched; 3 — `potSec` keeps 072's price.
