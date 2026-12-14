# 109 — The page only shows: the Priorities and who is played are the stage file's; the knobs, Refresh, Sign out and the ↻ go

**After 108 (run it once 108's commits are on `origin/rework`; never beside it). Small: one field read, six keys fed
from it, the Priorities' selects, the 🧭 switches, the achievements' knobs, Refresh, Sign out, the token's form and
the ↻ out, their check. With no `priorities` field in `stage.json` every value still reads from the stored config
and the fleet decides as on the start's commit; the page's controls go either way. The planning chat writes the
field after this task's report (the stage is watched: no second restart). No refactor, no repair riding along. The
restart is not due between 20:30 and 22:15 UTC.**

Read first: `docs/arch/planner/stage.md` (the top-level fields `sell`, `cut`, `drop`, `bank`: how they are read
and how a bad line is named), `docs/arch/planner/core.md` ("The switches": `risk.minWin`, `market`,
`expansionCap`, `raidGold`, `goldDay`; `setPlannerConfig`), `docs/arch/ui.md` ("Priorities", "The controls left
in the tab"), `docs/arch/planner/gold.md`, `docs/arch/planner/money.md`, `docs/arch/planner/bank.md` (the
expansion's cap), `docs/arch/fight.md` (`setMinWin`), `docs/arch/sync.md` (`boot`, `reconcile`, `login`, `logout`),
`docs/arch/service.md` (the token, what is exposed), `tasks/101-drop-list.report.md` (the same move for the
bank's marks).

## Why
- Alex, 12-14, of the Priorities card (the fight floor 75%, the market 25,000 a day and 20,000 a purchase, a
  day's gold 30,000, a bank expansion at most 250,000, a raid window's entries 0): the numbers leave the page and
  go to the stage file — the planning chat keeps them anyway. They stay his decisions: the chat changes one on
  his word only and writes it into `docs/decisions.md`.
- A number set on the page has no history and no reader: on 12-06 the expansion's cap raised there held the
  evening's raid and every purchase until task 088's report found it. In `stage.json` a change is a commit, the
  rehearsals and the outlook read the same numbers as the service, and a quick fix is one line.
- Alex, 12-14, asked next: every control goes — he uses none and plans to use none. So the 🧭 switches and the
  achievements' knobs (⭐, ⛔, the weight) go too; `first`, `exclude` and `weight` are empty today and the stage's
  `achievements` list already says what is chased.
- Alex, 12-14, then of Refresh and Sign out: the key is `.env`'s and the service reads the account by itself —
  they go too. Sign out (`logout`) forgets the stored token: the runners fail their next call and pause, one
  click stops the fleet. Refresh (`reconcile`) is the boot's read again: a restart does it. The three ↻ (the
  achievements', the road's, the pending rewards') ask what the service already reads on its own clock
  (`READ_EVERY`, the outlook's runs, the claim's interrupt). After this task the tab calls nothing of the engine.
- A hero is still switched off without a restart, by the chat: `on` is a key of the field.

## Where this starts
The top of `origin/rework`: 108's last commit — name it. The working tree holds the planning chat's files (this
task, `docs/state.md`, `docs/decisions.md`): commit them first as `Rework notes`.

## The change
1. **The field.** A top-level `priorities` of `stage.json` (the planning chat's), read as `bank` and `drop` are,
   at boot and on every change:
   `{ "minWin": 0.75, "market": { "day": 25000, "piece": 20000 }, "goldDay": 30000, "expansionCap": 250000, "raidGold": 0,`
   `"on": ["First", "Second", "Third", "Fourth", "Fifth"] }`.
   A key it holds is the planner's value in place of the stored config's `risk.minWin`, `market`, `goldDay`,
   `expansionCap`, `raidGold`, `on` (the list names who the planner plays; a name left off is switched off as the
   🧭 did it — `handBack` — and back on by `takeOver`); a key left out reads the stored config as today. Named and left out, the rest
   kept: a value that is no number, `minWin` outside 0.5–0.99, a negative gold, a name in `on` that is no character of the account, a key the field does not know
   ("priorities: goldday (unknown key)"). `goldDay` 0 is "no ceiling" and `raidGold` 0 "none by the fare", as today.
2. **One reader.** Everything that reads those six (the executor's floor through `setMinWin`, the market's
   purse, the day's gold, the expansion's reserve and its due test, the raid's fares, the status file, the World
   the outlook and the forward model get) reads the stage's value where the field holds one — the runtime, the
   outlook's child and `npm run outlook` on a day's snapshot alike. A change of the file takes effect at the next
   decision, with a `config` journal record a changed key ("priorities.goldDay 30000 → 25000 (stage.json)") and a
   raw line; a purchase or a fight already queued runs as issued.
3. **The stored config is not edited.** With a key in the field the stored one is not read: one line at boot and
   at each read of the stage that names the keys ("config.goldDay 30000 not read — the stage's priorities
   decide"). `setPlannerConfig` refuses a patch of such a key with that line.
4. **The page only informs.** The Priorities card keeps its six lines as text with their numbers and where they
   come from ("⚔ fights admitted at a win rate of at least 75% · stage.json", "· the stored config" for a key
   the field lacks); its selects and the patch's ✕ list go. A hero's card says "played" or "switched off
   (stage.json)" where the 🧭 stood. The open achievements keep their lines and lose the three knobs. The page
   calls `setPlannerConfig` nowhere: remove its route from the tab if nothing else calls it (say what did).
5. **The stored `first`, `exclude`, `weight`** are still read (empty today); one line at boot names a stored one
   that is not empty. They get no key in the field.
6. **Refresh, Sign out, the token's form and the three ↻ leave the page.** `reconcile` stays the boot's (and
   whatever else calls it in the service); `logout`, the tab's `login` and `setToken`'s exposure go if nothing but
   the page called them; `refreshAchievements`, `refreshOutlook`, `loadAchievements` and `loadPendingRewards` stay
   the service's own, no longer exposed to the tab unless the service itself needs the route. With no token the
   page says "no token: set TOKEN in `.env` and restart the service" where the form stood, and the console says it
   at boot.
7. **The token is `.env`'s.** A `TOKEN` in `.env` is the token; with none there the stored one is used as today
   (one line says so). First compare the two on the storage's copy without printing, logging or keeping either:
   equal, or none stored — ship it; they differ — keep today's order (the stored one first), say so under
   "Decisions for Alex", and change nothing of the token's path but the page.
8. **The rule, written down** (Alex, 12-14): a switch or a number that is ever needed is a field of `stage.json`
   the planning chat edits — never a control of the page. One line in `.claude/rules/service-ui.md` ("the tab
   holds no control: a new switch is a `stage.json` field") and in `docs/arch/ui.md`.

Not in this task: `deadline`, `goldPerHour`, the roles; a per-stage override of a priority; any change of what
the service reads from the account and when.

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made
  in `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json`, `docs/state.md`, `docs/decisions.md` are the planning chat's: not edited; a proof uses a scratch
  copy of the stage with `priorities`. The stored config is not edited.
- Nothing heavy runs between 20:30 and 22:15 UTC.

## The proof
1. A check (`check-stage`, or a new `check-priorities`), red before the change (show it), on the live copy's
   World with a scratch field: each of the six keys read from the field and the decision that turns on it — a
   fight at 80% refused with `minWin` 0.85; a purchase refused by `market.piece`; the day's gold spent against
   `goldDay`; an expansion due under `expansionCap` and not above it; a raid's fare with `raidGold`; `on` without Third — Third handed back, the four decide as before; a key left
   out — the stored value; a bad value and an unknown key — named, left out; no field — every decision and status
   line as on the start's commit.
2. A scenario or the check: the file changed while the service runs — the next decision reads the new number,
   one `config` record; `setPlannerConfig` of a held key refused.
3. The live lines from a zero-call scratch service on the copy with the field as above (today's numbers): the
   five first decisions equal the start's commit's; the boot's "not read" line.
4. The page built into a temp directory (`npm run build -- --outDir <temp>`): the Priorities card, a hero's card
   and an open achievement's line, with the field and without it — the rendered lines quoted; no select, switch,
   knob or button left, and no call from the tab into the engine (grep `rpc(` under `src/ui/` and the exposed
   names: list what is left and why). The scratch service with no token: the page's line and the console's.
5. The gate: `npm run typecheck`, `npm run check` whole; the reference follows (`docs/arch/planner/stage.md`,
   `core.md` "The switches", `gold.md`, `money.md`, `bank.md`, `docs/arch/ui.md`, `sync.md`, `service.md`, the
   checks' files; `CLAUDE.md`'s "again only on the Refresh button" and `.claude/rules/` where they name a control);
   `check-docs` green.
6. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then
   `109: the page only shows; the Priorities and who is played read from the stage file`.

## Report
`tasks/109-priorities-in-the-stage.report.md`, **at most 25 lines**: Summary (the field and its readers; what
the page shows; the gate's line; **restart needed: yes — not inside a raid's window**) · The line the chat is to
write (the JSON fragment with today's numbers) · Decisions for Alex (none expected; the token's order if the two differ) · How Alex verifies (after
the restart and the chat's line: the card's six lines say "· stage.json"; no select, 🧭, knob, ↻, Refresh or Sign out on the page) · Files.
