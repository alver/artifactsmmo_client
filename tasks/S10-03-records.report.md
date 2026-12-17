# S10-03 — The records the season's review lacked: report

## Summary
- From `origin/rework` at `da30e2a`; typecheck passed there (no `S10-01: typecheck` commit). The service now writes what S10-01's F
  lacked: a `tick` of each running step's and interrupt's meter every 15 min (a restart loses ≤ 15 min a bucket, not the step), what
  each decision beat and cut, a purchase held, a kill step's rest and food, a party member's wait, the stage file's list changes, a
  two-action loop. The digest shows each hero's hours that moved nothing asked, ⚑ at 3 h.
- **Decisions unchanged**: `rank(name, world).step` (key, rule, units, why) on all 42 `scripts/fixtures/world-*.json`, every
  character: **215 of 215 identical** at `da30e2a` and now (scratch worktree in `D:\Temp`, its own `node_modules`).
- **Restart needed: yes** — outside 20:30–22:15 UTC on a raid day (Tue, Thu, Sat, Sun) and a spawn or Duskworm the fleet is on.

## Each record, its size a day (projected on 12-13 → 12-16: 172–241 steps a day)
- `tick` {who, key, m}: one a bucket every 15 min of its metered time, ~350–365 a day → **195–222 kB** (each sized as its end's whole
  meter, an upper bound; the scenarios' ticks are 200–400 B).
- `step.beat` / `cut` / `cutTop`: **182 B a step** (mean of 243 smoke-test steps, max 398) → 31–43 kB.
- `held` 186 B, once a (code, by) a day → < 6 kB; `end.fed` / `end.party` 25 B on 94 of 239 smoke ends → ~3 kB; `stage` (a list's
  change) 143 B, a few a day; `spin` ~130 B a loop. **All together 233–273 kB a day**, under 300 kB.

## What the digest now shows
- Each hero: `moved nothing asked: 4.0 h — fallback · fallback:woodcutting 4.0 ⚑ nothing asked` (check-digest's made-up day). S10-01's
  classification moved into `scripts/journal-read.mts` (`classifier`, `NEED_RULES`), read by `digest.mts` and `hours.mts`.
- `days.md`: a `none` column; Trouble: `spin` rows; the market: "held by a cap or a reserve: N — by …"; a re-attached step's hours are
  its partial end plus the last tick before the boot (`withTicks`). The fixtures were re-recorded after reading the difference.

## The proof
- Scenarios: `journal-tick` (ticks at 15 and 30 min; killed at 35, the reader's sum within one fight of 40), `journal-spin` (one `spin`
  for 30 pairs, none with a gather between), `journal-stage-list` (one code added → one record with it), `journal-held` (every
  decision refuses the palms: one `held` a day). `check-digest`: the made-up day's ⚑, a tick, a spin, two holds.
- `hours.mts` on a frozen copy of the logs cut at 12-17 14:39 UTC: `hours.md`, `hours.json`, `never.md`, `cost.md` byte-identical at
  `da30e2a` and now. Its measures may now name `cut`, `beat`, `held`; one reading them before this task stays "not measurable".
- Smoke (zero-call mock, port 5199, token-free seed): every step record has `cut`, `beat` where a scored candidate stood below; the
  scratch `stage.json` edited: `{"field":"5: every skill to the cap, then the walk · achievements","added":["novice"]}`; no "no step".
- The gate: typecheck clean; `npm run check` 251 of 251 ok (880 s); `check-docs` green (journal scenarios → `checks-journal.md`).

## What is still not recorded
- The minutes between a bucket's last tick and a restart; a change of `stage.json` while the service is down (the first read is the base).
- In `cut`: the stage's achievements list (`targets.ts`), fight admission and blocks (`pickMonster`), a full bank, the market's rules
  1–3; `beat`'s `rule` is the pool that held it, not the rule that would take it. In `held`: a rune's, a merchant order's, a bid's caps.
  In `party.waited`: the raid's opening. In `spin`: three-action loops, refused actions. The outlook's road writes none of these. No
  measure of `docs/season10/own/rules.json` reads `beat`, `cut` or `held` yet: `cost.md` is unchanged until one does.

## Files
`src/lib/journal.ts`, `src/state/{planner,market,queue}.ts`, `src/plan/planner/{decide,stage}.ts`; `scripts/{journal-read,digest,
check-digest}.mts`, `scripts/season/hours.mts`, `scripts/fixtures/digest/`, `scripts/scenarios/journal-{tick,spin,stage-list,held}.mts`;
`docs/{journal,digest,tasks}.md`, `docs/arch/{service,scenarios,checks-journal,README}.md`, `docs/arch/planner/{core,gold,stage}.md`.
