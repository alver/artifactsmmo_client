# Season 9's baselines for phases 1–2 (S10-07)

Measured on 12-18 at S10-07's commit, on this PC beside the live service, each run alone. Phase 0 only: no s10 code yet. The
speed bar (`design.md` § 11): an s10 decision within 3× of s9's median, the 28-day run within 15 minutes.

## A decision's milliseconds
`node --import tsx scripts/season/s9-decisions.mts`: `rank(name, world)` on every character of the 42
`scripts/fixtures/world-*.json` (43 Worlds: `world-2026-11-22-0600.json` holds two), 215 decisions, about 8 minutes. The first
decision on a World fills that World's caches (memos keyed on it): 43 of 43 times the slowest of its World, so it is timed apart
too. The bar's median is the `all` row's, **227.5 ms** (3×: 683 ms); the parent commit gave 231.1 ms on the same run.

| fixture | decisions | median ms | p90 ms | max ms |
|---|---|---|---|---|
| world-2026-11-20.json | 5 | 31.8 | 2945.2 | 2945.2 |
| world-2026-11-21.json | 5 | 59.2 | 2625.1 | 2625.1 |
| world-2026-11-22-0600.json#0 | 5 | 54.5 | 2809.0 | 2809.0 |
| world-2026-11-22-0600.json#1 | 5 | 55.3 | 2882.5 | 2882.5 |
| world-2026-11-24.json | 5 | 47.1 | 2206.6 | 2206.6 |
| world-2026-11-25.json | 5 | 19.4 | 5067.6 | 5067.6 |
| world-2026-11-26.json | 5 | 768.3 | 6070.0 | 6070.0 |
| world-2026-11-27-1635.json | 5 | 185.7 | 4741.8 | 4741.8 |
| world-2026-11-27.json | 5 | 995.1 | 6255.5 | 6255.5 |
| world-2026-11-28-0946.json | 5 | 45.3 | 3982.7 | 3982.7 |
| world-2026-11-28-1404.json | 5 | 285.0 | 7196.7 | 7196.7 |
| world-2026-11-28-2107.json | 5 | 10.5 | 6773.9 | 6773.9 |
| world-2026-11-29-0934.json | 5 | 13.9 | 5622.6 | 5622.6 |
| world-2026-11-30-1008.json | 5 | 354.1 | 9502.6 | 9502.6 |
| world-2026-11-30-1135.json | 5 | 397.3 | 6851.8 | 6851.8 |
| world-2026-11-30-1254.json | 5 | 334.8 | 4904.5 | 4904.5 |
| world-2026-12-01-0940.json | 5 | 448.1 | 7871.8 | 7871.8 |
| world-2026-12-01-1252.json | 5 | 571.8 | 6615.8 | 6615.8 |
| world-2026-12-02-0900.json | 5 | 698.0 | 4586.4 | 4586.4 |
| world-2026-12-02-1519.json | 5 | 322.9 | 3448.4 | 3448.4 |
| world-2026-12-02-1848.json | 5 | 114.7 | 2450.1 | 2450.1 |
| world-2026-12-03-0000.json | 5 | 34.2 | 5643.8 | 5643.8 |
| world-2026-12-04-1240.json | 5 | 2.6 | 3609.2 | 3609.2 |
| world-2026-12-05-1119.json | 5 | 143.9 | 8034.5 | 8034.5 |
| world-2026-12-06-1027.json | 5 | 11.3 | 15319.4 | 15319.4 |
| world-2026-12-06-1503.json | 5 | 4.9 | 4950.7 | 4950.7 |
| world-2026-12-07-1006.json | 5 | 24.5 | 10150.3 | 10150.3 |
| world-2026-12-07-1325.json | 5 | 10.5 | 9605.2 | 9605.2 |
| world-2026-12-08-0949.json | 5 | 16.9 | 13214.3 | 13214.3 |
| world-2026-12-08-1507.json | 5 | 10.4 | 21769.5 | 21769.5 |
| world-2026-12-09-1345.json | 5 | 8.5 | 9046.3 | 9046.3 |
| world-2026-12-12-1918.json | 5 | 412.9 | 9581.9 | 9581.9 |
| world-2026-12-12-2120.json | 5 | 491.8 | 11013.0 | 11013.0 |
| world-2026-12-12-2240.json | 5 | 427.8 | 12416.2 | 12416.2 |
| world-2026-12-13-0835.json | 5 | 679.7 | 14094.0 | 14094.0 |
| world-2026-12-13-1257.json | 5 | 638.0 | 14892.5 | 14892.5 |
| world-2026-12-14-0941.json | 5 | 380.7 | 16386.5 | 16386.5 |
| world-2026-12-14-1136.json | 5 | 73.4 | 25880.3 | 25880.3 |
| world-2026-12-14-1406.json | 5 | 454.1 | 22898.9 | 22898.9 |
| world-2026-12-14-2110.json | 5 | 308.7 | 30857.5 | 30857.5 |
| world-2026-12-16-1624.json | 5 | 258.5 | 18847.3 | 18847.3 |
| world-2026-12-16-2029.json | 5 | 327.5 | 16065.4 | 16065.4 |
| world-gear-first.json | 5 | 1040.3 | 7144.8 | 7144.8 |
| all | 215 | 227.5 | 7144.8 | 30857.5 |
| all: the first on its World | 43 | 7144.8 | 18847.3 | 30857.5 |
| all: the rest | 172 | 49.3 | 739.7 | 6307.8 |

## The 28-day `defaults` run
`node --import tsx scripts/season/day0.mts --core s9 --shape defaults --days 28 --world logs/world/2026-12-18.json`:
**362 s** wall (the script's own 361.4 s from the road's start to its files written, plus about half a second of start, as
the 3-day run's 35.4 s against its 34.8 s); 3,623 steps (S10-05's count), peak 1,181 MB. Its day lines' sha256:
`d7d8af9e5c6194307ad49d2d88a12be0a757612e39634ef9eca62b7f53d5554a`.

## The 3-day `defaults` day lines
`node --import tsx scripts/season/day0.mts --core s9 --shape defaults --days 3 --world logs/world/2026-12-18.json`: 513 steps,
35.5 s. Its day lines (the `"k":"day"` lines of `--json`, one a line, each ending `\n`; the run's own line prints the same
hash) have the sha256 **`b2da5c1cf3559ee330b4270fdd84834c5c64bd37d2a6f4c520c1dd751ed4e762`**, at S10-07's commit and at its
parent, byte for byte: s9 under the new `core` parameter plays as before. Phase 1 shows it again by the same run.
