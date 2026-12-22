# 124 — The Shattered Star: the dust to fragments, five New Year's Stars, a capped fighter's artifact slots

**An engine change: a restart (Alex's), not inside 20:30–22:15 UTC of a Fairy's night (Tue, Thu, Sat, Sun). Runs after
123 is committed. The event ends 2027-01-17 (UTC); the service runs unattended over the holidays, Alex looks in once a
day: 120's rule holds — nothing here may leave a hero standing.**

Read first: `tasks/123-runes-artifacts-hands-tasks-magic.report.md`; `docs/arch/data.md` ("A new season");
`docs/arch/gear.md` ("Artifacts, the bag, the rune"); `docs/arch/planner/needs.md` (Candidates), `bids.md`, `stage.md`,
`bank.md`. The event: https://artifactsmmo.com/news/the-shattered-star, https://docs.artifactsmmo.com/changelog/ (9.1.0).

## Why
- **The event** (12-18 → 01-17 UTC): Star Dust drops from any fight (1% base), any gathering (0.5%) and raids (1 per
  20,000 damage, at most 5 an account a raid). The Archaeologist ((6, 13) overworld, always there, no condition) gives
  a `star_fragment` for 100 `star_dust` and a `new_year_star` for 6 fragments. Dust and fragments trade on the exchange;
  the star does not.
- **The star** (artifact, level 20): dmg +25, critical strike +8, prospecting +100, haste +5. Beside what is worn in the
  free slot (a doll, a pearl) it is about +15% damage on Fourth's and Fifth's sheets of 12-22 (arithmetic, not the sim),
  and the pearl's prospecting with it. No artifact of the catalog gives more damage.
- **The community goal**: 2,027 fragments bought from the Archaeologist, by everybody; `GET /` `data.community_event`
  stood at 221 from 24 accounts on 12-22 10:10 UTC — ~50 a day, ~68 a day are needed. If it is reached, every account
  with one fragment bought there has the badge, and 01-22 → 01-24 is a weekend of double XP and double drops for all.
  Fragments from the exchange do not count.
- **What we have**: 515 dust in the bank + 2 in bags (12-22 10:09 UTC), ~116 a day with nobody asking for it (bank + bags
  78 → 192 → 323 → 427 at the midnights 12-19 … 12-22). From the journal since 12-18 12:00: 1.4 per 100 fights, 0.65 per
  100 gathers. At that pace ~3,600 by the end: **five stars (3,000) fit, with ~600 over**.
- **The engine does not know any of it**: `public/data/` is the snapshot of 11-04 (9.0.0); the four codes are in no
  file. The dust lies in the bank and nothing would ever spend it.

## Where this starts
The top of `origin/rework` after 123 — name it. The working tree holds the planning chat's files (this task,
`docs/state.md`): commit them first as `Rework notes`.

## The change
- **A. The catalog of 9.1.1.** `node scripts/fetch-data.mjs` into a temp directory, the diff against `public/data/`
  read and listed in the report (what 9.1 changed beside the event), then committed; the new icons
  (`npm run assets`). The atlas is regenerated only if the diff touches what it reads (a monster, a recipe, a gear
  item's effects); say which. The star is an event's artifact: not in the atlas' pools of a season's start.
- **B. The dust becomes fragments as it comes.** While the event is live (its last day a dated constant or a stage field,
  2027-01-17 23:59 UTC) and the fleet lacks stars, every full 100 dust banked is traded at the Archaeologist, not held for
  a whole star: a fragment bought counts for the goal the same minute and loses us nothing. A free worker's step (the
  nearest one, between its steps; behind the kitchen's, the belts' and a live spawn's work, ahead of its lane gather and
  its fallback), as many fragments as the bank feeds; when six are banked, the star in the same trip. The count: one
  star a hero, five in all; after the fifth, or after the event, no trade. **The first trip is due at once (5 fragments).**
- **C. The star is worn.** With `new_year_star` on the stage's `pieces` it is a fight's artifact by 123's rule (a banked
  one needs no asking), passed on through the bank as gear is; the fighters first, then the party's thirds, then Third.
  In a gathering job it stands by its prospecting as the pearl does.
- **D. A capped fighter's slots.** The Novice Guide and the Lost World Map are pinned for their wisdom; a hero at combat 50
  earns no combat XP, so in its **fights** (alone, a party's, an event's, a raid's) they are not pinned: the solve fills
  the three slots (the star, an Altar Totem, the Life Crystal …), a pinned one stays only where nothing banked is
  better. Its gathers and crafts, and every hero under 50, as today. Watch the churn: a set that differs only in a
  slot the fight does not feel is not swapped. If D is more than a small change, leave it out and say what it takes.
- **E. The dust on `bids`.** `"bids": {"star_dust": {"max": 50, "count": 600}}` places and raises orders as a
  listed piece's leaf (123 C), inside the day's gold and the market's ceilings; closed when the banked dust and fragments
  cover the stars still short, and by itself on the event's last day (the locked gold comes back).
- **F. Say, change nothing:**
  1. First, Fifth, Second and Fourth: p, seconds a win and potions with the star, then with D's slots — the hellhound, the
     dusk beetle, the sandwarden, the efreet alone; Rosenblood's trio; the Fairy's raid (damage a fight).
  2. The Empress's trio (84% in 121 with E's kit) and the Sun with a star on each; then with a **Champagne** each (utility,
     +25% damage of all four elements for one fight; 1 dust at the Nomadic Merchant until the event's end): p, damage a
     fight, the bottles the two phases would drink. The chat decides from it how much of the last dust goes there.
  3. The day of each of the five stars at the pace since 12-19, without E and with it filled.
  4. Dust an hour by kind of work after 123's D (a task in the fallback's place): is any fallback left at 1–1.4 an hour?

## Rules
- Requests: `fetch-data.mjs`, the assets, and `GET /` for the event's block; **nothing on the account**. The
  live World from a copy of `.ammo/storage.db` and its `-wal` in `D:\Temp\ammo-124` (never opened in place;
  `ammo:v1:token` never printed, logged or copied further); deleted at the end. `stage.json` is not edited: its lines
  are named in the report.
- Dust and fragments are never on the `drop`, `sell` or `offers` lists while stars are short; the merchant's 600 gold a
  fragment is not taken.
- The new catalog must not move season 9's decisions by itself: `s9-decisions.mts --compare` 215 of 215 with A alone,
  a row that differs named with its reason; then with the rest.

## The proof
1. Checks or scenarios, red on the start's commit, green after, on the fake: 517 dust → a worker's trip for 5 fragments;
   6 fragments → the star, made and worn by the next fighter; 99 dust, five stars held, or a day past the event → no
   trip; the bank's hero not pulled off a live spawn for it (B, C); a capped fighter's fight set with the star and a totem
   and no wisdom, its gather set and a level-46's fight set with the pinned two (D); the bid placed and closed (E).
2. On the copy with the lines: the five decisions and their whys — who goes to the Archaeologist and when.
3. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/data.md`, `gear.md`,
   `planner/needs.md`, `bids.md`, `stage.md`, `order.md`; `check-docs` green.
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, `124: the catalog of 9.1.1`, `124: the
   shattered star`.

## Report
`tasks/124-the-shattered-star.report.md`, **at most 30 lines**: Summary (A–E a line or two each, F's answers;
**restart needed: yes — not inside 20:30–22:15 UTC of a Fairy's night**) · The stage's lines the chat is to write
(`pieces` + `new_year_star`, `bids.star_dust`, a new field if B made one) · Decisions for Alex (none is expected) · How
Alex verifies (the first trip: 5 fragments, `community_event` counts them; the first star and who wears it) · Files. Its
row in `docs/tasks.md`.
