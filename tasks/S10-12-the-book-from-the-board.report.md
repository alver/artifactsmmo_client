# S10-12 — The season book from the board, and the milestone scheduler: report

## Summary
- From `origin/rework` ef8e6ef (S10-11). Nothing under `src/`, `logs/` or `docs/arch/` changed; no request. **Restart needed: no.**
- **The premise does not hold where it matters most.** The fastest fleets' crafts at 30, 35 and 40 were never read: they passed those on days 11, 14–15 and 19–21, and
  the first read is day 23. The 30 / 30 / 25 of `walls.md` is slower fleets', and in 10 of its 13 accounts another fighter already stood past 30; truly first: 24 / 26 / 22
  (3 accounts, day 33). S10-09 to S10-11's bar at 30 rested on it. The book gives `null` there, with the reference's own bounds and the slower fleets' value marked apart (`seen`).
- **The reference:** 16 of 62 accounts by mean rank on the days to 30, 40, 50, by the shape at their first read. Even, 6: uaprsf, hunter2, Wudagem, brinko, Alrick00, Elaus_.
  Fighters and workers, 10: Fox___, Big_Shark, Eloimaya, krolov, at0mstr0m, Pischke, Trobyss, Turbofish, LewisHeidrick, _zero_. All 16 days to 30 and 40 are interpolated.
- **For the shape's decision:** README's "12 of 16 even" (3rd at 50 by day 45) is the shape at the newest read, after the workers caught up. At the first read it is 10 and 6.
- **The book knows** the days, dated achievements, points; XP sources to 25 (members' kills by a rule); from 45 the levels, tools; from band 35–40 the sets. **It does not know** any set to 25,
  the crafts to 25, the bank, the gold.
- **Part 13 in three lines:** the milestone's goals and their inputs are one graph in hours; its ETA is a list schedule (a doer does one thing at a time), the critical path its last chain.
  Each character takes the ready node with the longest tail. Slack goes to the next milestone, then the book's achievements, then any by points an hour. `W` goes.
## A. What is known, by stage (reference accounts; even / fighters and workers; † under 5; "slower" = other accounts' reads)
| stage | crafts, gathering, cooking, alchemy | sets | XP sources, parties | tools | achievements, days |
|---|---|---|---|---|---|
| 1–10, 10–20, 20–25 | not known (upper bound: first read; lower: dated) | not known | totals 2† / 6; party not known | not known | dated 6 / 10; day of 20 interpolated |
| 25–30 | bounds; slower 3† | slower 29 / 6 fighters | slower 29 / 6 | slower 3† | dated; day interpolated |
| 30–35 | bounds; slower 8 / 6 | read 2† / 1† fighters, slower beside | read 2† / 1† | slower 8 / 6 | same |
| 35–40 | bounds; slower 20 / 8 | read 8 / 10 | read 8 / 10 | slower 20 / 8 | same |
| 40–45, 45–50 | read 4† / 8, 6 / 10 | read 21 / 30, 26 / 34 | read, same counts | read 4† / 8, 6 / 10 | dated; 45 partly interpolated |
| the cap | final 6 / 10 | read 30 / 29 | read, in hours on the tile (no XP) | read 6 / 10 | dated |

Bank and gold: private at every stage; only the count of expansions is in the totals (5–11 in the 8 reference members). `ours`: levels from day 22 (journal), 10 and 25 dated. `walls.mjs` now has 45–49 and 50.
## D. Where the book would have asked earlier (crafts weapon/gear/jewelry; book = part 13's goal, fighters and workers)
| at | season 9: ours vs book | earlier | S10-11 W 3 `defaults`: its vs book | earlier |
|---|---|---|---|---|
| 1st 30 | day 27.0: 23/26/23 vs 24/26/22 | weapon 1 | day 13.7: 18/18/19 vs 24/26/22 | weapon 6, gear 8, jewelry 3 |
| 1st 35 | 29.3: 30/30/28 vs 29/26/22 | nothing | 19.8: 25/20/24 vs 29/26/22 | weapon 4, gear 6 |
| 1st 40 | 30.6: 31/31/30 vs 30/31/28 | fishing 3 | 26.0: 27/30/25 vs 30/31/28 | weapon 3, gear 1, jewelry 3, alchemy 18 |
| 1st 45 | 32.9: 32/35/35 vs 31/35/31 | fishing 19, cooking 10, woodcutting 7.5, mining 4, alchemy 2 | not reached | — |

The 2nd fighter (0–0.7 days later) differs by at most 2 levels. **By this book (at 30–40 the slower fleets' crafts) ours did not lose season 9:** we took 3–5 days a band longer to 30, then were 1–6 faster in each to 50. The core's runs do lag on crafts.
## Part 13's choices
Goals: the read value, else the bounded slower one (gear crafts) or the dated floor (gathering) · roles by combat rank, the holder then the highest in the skill · hours by `cost.ts`/`bundle.ts`, no depth limit, a drop's monster a node · longest tail first ·
slack = least float less 1.5 h, a step cut to it · the band's set, then its 2nd and 3rd piece, then `wallRoad` · `W`, the pooled price and `L` out · the bar with the book's numbers (crafts at 30: 19/21/17, looser than 25/25/20).
## The proof
Raw bodies by a separate reader, 10 of 10 as the script's. Reference at 30 (Wudagem, krolov) and 40 (Wudagem, Eloimaya): the first read is already past, so the task's hand check there is impossible. Instead: ArmaRGool 30 23/24/22, PingouinDuTurfu 30 24/26/22,
br_lemes 40 30/33/32, ShadyBliss 40 31/32/30; reference at 45: Turbofish 35/40/36, Eloimaya 31/35/31. `walls.mjs` old against new on the same reads: bands 25–44 identical (tables and rows). Two runs of each script: same bytes. `book.mjs` fails itself if a day is over 1 off `pace.json`. `npm run check -- check-docs` ok.
## S10-13's first step
`World.book` (day0 gives it the file) and the goals' numbers by part 13's rule, then the graph and its ETA printed for the day-0 World before any choice uses it. Alex: is the looser craft bar at 30 accepted? `walls.md`'s hand part B still quotes 12-18's counts.
## Files
`scripts/season/{book.mjs (new),walls.mjs}`; `docs/season10/{book.json,book.md}` (new, 110 KB), `board/walls.{md,json}`, `design.md`; `docs/tasks.md`; this report. **Appendix:** [`book.md`](../docs/season10/book.md) (51 lines, so linked).
