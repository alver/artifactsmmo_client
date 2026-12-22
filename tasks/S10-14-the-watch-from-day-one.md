# S10-14 — The board watch: the leaders tracked from season 10's first read, the seasons apart

**A task of the season line (`docs/season10/README.md`). On 12-22 Alex chose the simpler plan: in season 10 we watch the
fastest fleets and repeat their steps a day or two later. The watch is the base of that plan. It must read everything the
API shows of the leaders, keep a list of the leaders and follow them from the reset with nobody touching it, and keep
each season's data apart.**

What the chat found on 12-22:
- **The site is not a separate source.**
  - The site's leaderboard pages are rendered on its server (SvelteKit). The browser makes no call to the API.
  - So the site shows the same API's data. Its new layout of 12-22 does not touch the watch.
  - The reads of 12-22 00:00–08:00 were whole, with 271–336 requests each and no non-200.
- **The raw bodies already hold more than the pages show.**
  - **The character:** the combat and elemental stats, the effects, and every slot (rune, bag, artifacts, utilities). Also
    the inventory, the task and the position.
  - **The members' counters:** monsters, resources, items crafted by code, 33 action kinds, and deaths.
  - **The achievements**, each with `completed_at`.
  - **The card:** badges and skins.
- **The cadence stays every two hours (Alex).** The site's footer says the leaderboard is updated every 120 minutes and
  holds the 1,000 highest-ranked characters. The account reads answer live, but two hours is enough for steps
  repeated a day or two later.
- **The buckets disagree.**
  - The docs' rate-limit page (`docs.artifactsmmo.com/api_guide/rate_limits/`) lists the GETs of `/accounts/{a}`,
    `/accounts/{a}/characters`, `/accounts/{a}/achievements`, `/characters/{name}` and `/characters/{name}/stats`
    under the **data** bucket (2,000 an hour).
  - S10-04's header probe of 12-17 saw `x-ratelimit-limit-hour: 300` on the `/accounts/` paths.
- **What breaks at the reset:**
  - The pick is by achievement points, which are zero for everyone then.
  - Season day 1 is the constant `2026-10-31` (`season.mjs`), while the server says `2026-10-24`.
  - Season 9's and 10's reads would mix in `derive`, `roads` and `counters`, because the same names restart at level 1.
  - Only the combat sort of the characters' ladder is read.
  - `GET /grandexchange/stats` (new on 12-21) and the active events are not kept.

Read first:
- `scripts/board/README.md` and every script in `scripts/board/`;
- `tasks/S10-04-season9-final-read.report.md`, and in `scripts/season/final-read.mjs` its pacing by bucket and its
  mocked-`fetch` rehearsal;
- `docs/season10/README.md`, and `docs/season10/book.md` (its reference accounts).

## Where this starts
- The top of `origin/rework`: name it.
- **The watch runs every two hours from this working tree**, so an edit to `scripts/board/watch.mjs` is live at its
  next start.
  - Edit in a scratch worktree under `D:\Temp`. It gets its own copy of `node_modules`.
  - Bring the files into the working tree only once the proof is green, between :10 and :50 of an odd UTC hour.
    Say when.
- **Not beside a numbered task that changes `scripts/board/`.** If one is open, stop and say so in one line.

## The work
A. **The buckets, measured.**
   - Five public GETs with no token. Keep each one's `x-ratelimit-*` headers:
     - `/accounts/uaprsf/characters`
     - `/accounts/uaprsf/achievements?size=1`
     - `/characters/frtCraft`
     - `/characters/frtCraft/stats`
     - `/leaderboard/characters?size=1`
   - Write each path's bucket into `scripts/board/README.md`. It replaces "all of it is the data bucket" and S10-04's
     line.
   - From the bodies of the 12-21/12-22 reads, find when the ladder refreshes (the `total_xp` of the same characters
     across reads). Say whether the even-hour reads fall well after a refresh.
B. **Everything public, listed.**
   - From the OpenAPI document (`https://api.artifactsmmo.com/openapi.json`, public documentation), list every public
     GET that shows other accounts or the state of the world. For each one, give in `scripts/board/README.md`:
     - who reads it: the watch, the service, or neither;
     - its bucket;
     - what it tells about the leaders.
   - Add to the watch, raw and gzipped like the rest:
     - the other eight sorts of `/leaderboard/characters`, every page up to 10, once a UTC day (as the cards are);
     - `GET /grandexchange/stats` and `GET /events/active`, in every read.
   - Anything else worth reading (e.g. `/grandexchange/history/{code}`, if it names buyers and sellers) is proposed in
     the report, not added.
C. **The leaders, tracked.**
   1. **The leaders' list.** `logs/board/leaders.json` is rewritten after each `roads` run from the season's own data:
      - the accounts of the fastest third by the watch's rates (`accounts.csv`: `third_cb3`, `third_skill`,
        `third_points`);
      - the top 20 by points;
      - `alverus`;
      - each with the reason it is there.
      It is kept by season: `{ season, built, accounts: [{ account, why }] }`.
      - At a season change, the last list of the season before stays as it is.
      - The new season's list replaces it only once the new season has 7 days of reads.
      - Season 9's list is built now, from the current data. Print it in the report and compare it with the book's
        16 reference accounts.
   2. **The pick.**
      - The leaders' list and `alverus` are never dropped by the cap of 80.
      - Then today's rule: positions 1–50 and the accounts near `alverus`. While the ladder's 50th account has zero
        points, positions 1–50 come from the characters' ladder instead, by each account's best `total_xp`.
      - Then `accounts.json`, as now.
      - No date switch: the rule follows the data.
   3. **The season's day 1.**
      - `season.mjs` takes each read's season and `start_date` from that read's `GET /`.
      - Season 9 keeps `2026-10-31`, the planning chat's, so every number written so far stays.
      - Explain in the report why the server says `2026-10-24`.
   4. **The seasons apart.**
      - `derive`, `roads` and `counters` treat each season as its own dataset. Season 9's files stay where they are,
        byte for byte; a later season's go to a folder of their own.
      - The page (`view/`) opens on the newest season and can switch to the one before.
      - The raw reads stay where they are. `reads.jsonl` already holds each read's season.
   5. **The catalog.** `public/data/` is refreshed at the reset by the planning chat. Until then, a code missing from
      the catalog breaks no board script: it is kept, and printed as its code.
D. **Every board script takes `--home <dir>`** (default `logs/board`), so the proof runs in scratch.

## The proof (all in scratch: nothing written under `logs/` or `.ammo/`)
1. **Season 9 unchanged.**
   - Copy the reads of 12-20 → 12-22 and the derived, roads and counters files into scratch.
   - Run the new `derive`, `roads`, `counters` and `view/build` there. Every season 9 file must be byte for byte the
     same as the working tree's.
   - Run `watch.mjs --dry` new and old. They must print the same pick and the same requests by kind, but for B's
     additions and the leaders kept, each named.
2. **A rehearsed reset**, on a mocked `fetch` as S10-04 did, with no network. The mock serves:
   - `GET /` with season 10 and a `start_date` of now;
   - every ladder at zero points;
   - five characters an account at level 1;
   - no achievements;
   - a few codes not in the catalog.

   Run reads every two hours over 72 mocked hours, with `derive`, `roads` and `counters` after each. Show:
   - the pick: season 9's leaders first, then the characters' ladder;
   - the requests a read, by bucket;
   - season 10's dataset apart from season 9's;
   - no throw.
3. **One real read** with the new requests, into `--home D:\Temp\…` (public GETs only). Give its requests, its time, and
   each bucket's remaining before and after.
4. **The gate:** `npm run typecheck`, `npm run check -- check-docs`, and `node scripts/board/verify.mjs --home <scratch>`.
5. **One commit**, staged by path, pushed to `origin/rework`: `S10-14: the board watch from day one`.
   - With it, by path, the preparation chat's files as they stand: `docs/season10/README.md`, this task file, and
     `tasks/S10-13-the-milestone-scheduler.md` (parked).

## Rules
- **Files this task may change:** `scripts/board/**`, `docs/tasks.md`, and its report.
- **Not touched:** `src/`, `public/data/` and the schedule. The service is not started, stopped or restarted. Nothing is
  built into `dist/`. No new dependency.
- **Requests to the game:** only A's five, B's OpenAPI document, and proof 3's one read.
- **Restart needed:** no.
- **Re-registration of the scheduled task:** not needed.

## Report
Write `tasks/S10-14-the-watch-from-day-one.report.md`, at most 40 lines:
- the buckets, as measured, and when the ladder refreshes;
- the API's table in short: what is read, what is not, what is proposed;
- season 9's leaders' list against the book's reference;
- the proofs;
- what is left for the reset day.

Add its row to `docs/tasks.md` as `| S10-14 | … |`.
