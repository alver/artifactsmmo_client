# 072 — The raid's way in: report

## Summary
- From `9aafc4b` (071). **A to D are built. Restart needed: yes.** No request to the game. **The 12:25 copy**
  (`D:\Temp\ammo-072\live.db`): newest `log` 12:25:00 UTC, 25,129 gold, Greater Health ×8, one Healing Aura Rune; both first
  kills done; the scratch stage (stage 4: `party.third` Fourth, `party.raids` the Enchanted Fairy).
- **A.** A boss's step plans in what the members hold with a priced pass (`party.ts kitPass` "held"/"runes": the bank's
  potions placed or taken off): a potion at its units a won fight × its chain (`potSec`; unbrewable as the dearest brewed:
  Greater Health 442 s, splash 207 s, boost 432 s), a loss at its cost in play (`lossSec`: the way back, an entry's keys,
  the boss's 24 h block); the fewest seconds a win at the floor (`kitBetter`), on one stream (160 rolls, the answer 400); of
  the admitted parties of both sizes, the fewest members' seconds. A listed, read raid's window of potions (`RAID_STOCK` 60
  × units × wearers) is out of the bosses' pools and takes (`raidKept`); the raid's ranking prices its potions too. An
  entry's kills: each potion's stock over what all its wearers drink (a sliver drinker halved it: the raid's two-rune
  entry 3 → 6 fights). The why: "potions a win: … (2,929 s at their chain)". A fight alone is untouched.
- **B.** `train.ts raidWayParents`: while a listed raid is read, the Enchanted Potion is the need of the highest alchemy
  (Third, 45): 13 held (two windows of 6 and a trip), opens under 7, stays open to 13 while in flight; made by its recipe
  (`Parent.made`: it is a dryad's drop too). Mushrooms: the first trip by the fare, later ones by a potion; the salmon bought
  (rule 1's one exception, while nobody fishes 40: the 3-trade reference holds), kept from the cook; the fare before a rune.
- **C.** `reach.ts`: a restricted place an item's `teleport` reaches is entered by it where the stock pays (`wayIn`, less
  the party's next window of 6 for any trip but the raid's); its toll is the item as a key (`via` "use:…"). The raid: each
  take an entry's potion and 1–3 ways back, no gold, where the stock pays every entry; else the fare within
  `config.raidGold` (**default 0**; a 0 on the Priorities row); else "waits: 3 Enchanted Potion an entry, N held". Runner:
  `moveTo` uses a teleport from the bag first; after a loss a spare, else one from the bank, else the fare; `spend` `way`,
  the window's `ways`; the fake `use`s a teleport.
- **D.** `CLAUDE.md`: the scratch worktree and its link (removed that way twice here; `node_modules` stayed whole).
- **Proof 2** (zero-call service, `logs-s1`…`s8`; 071 on `9aafc4b`, `before-071.txt`). Third: "worker, the raid's way in:
  … Enchanted Mushroom ×7 … 0 held of 13 …, for the window of 12-03 21:00Z — … 5000 gold". **The priestess**, today: 071
  no party (the 8 Greater Health cap an entry at 0); 072 100% on 24.1 splash + 2 boosts a win (5,830 s), 4 kills an entry.
  Second rune: 071 the lich, 1 kill, 7 Greater Health; 072 100%, 10 splash + 2 boosts (2,929 s), 8 kills, no Greater Health.
- **The raid, window open** — today's bank: it waits (no potion, purse 0) and the priestess plays. 13 potions laid in:
  **77%**, 9,777 damage a won fight, 17 fights an hour; First tanks (dreadful staff, aura rune, Greater Health), Fifth
  (healing rune; boost + splash), Fourth (no rune; splash); **each take 2 Enchanted Potions, no gold**; the 8 Greater Health
  pay 8 fights. Second rune too: **98%**, 8,973 damage, Fifth tanks, 7 fights on them. No Greater Health: no raid passes.
- **Red on `9aafc4b`** (`red.txt`): `check-raid-way` 6 of 7 fail (case 2 held there too), `raid-potion` fails. Re-pinned:
  `check-party-third` 3, 7 without party potions, 5, 6 at a 99.9% floor; `check-raid` at a 30,000 purse. **Gate:**
  typecheck clean; **177 checks: 177 ok, 0 failed — 418.0 s**; UI build into `D:\Temp\ammo-072\dist` clean; docs green.

## Decisions for Alex
1. **A loss's price drives the potions.** A lost boss fight blocks it 24 h, priced as the whole day (an upper bound: the
   lich's party gives back ~85%). So the plans keep p near 100% (24 splash a win on one rune), and the "every member's
   pick" test counts no brewing. Price the block at the next work's rate, count the potions in that test, or keep it?
2. **The second aura rune is no longer wanted** (070: only where nothing else passes; the splash carries the priestess,
   the raid passes at 77%). With it: 10 splash a win instead of 24, the raid 98%. Buy it by hand?
3. **Thursday.** `raidGold` 0: potions only. Third's first trip needs the bank to free 5,000 (129 to spare today); the
   salmon waits for its reference read. Open the purse as a fallback if the 13 are not banked by 20:45?
4. **Greater Health**: the 8 pay 7–8 raid fights; without, no raid plan on one rune (brewing them stays parked). And the
   alchemy XP pick gathers enchanted mushrooms through a potion above 6 held (4,809 XP/h, its best): keep?

## How Alex verifies
- `npm run check -- check-raid-way`, `npm run check -- raid-potion` (red on `9aafc4b`).
- After the restart: Third's "the raid's way in" step — a `spend` `fare` 5,000 at (−4, 9), 7 mushrooms, the salmon's
  `market` record (or its `wanted` line), the brew, 14 potions banked, the need closed at 13.
- Thursday ~20:45: the Season card's opening, "the raid's pull", three `spend` `way` (no `fare`) and the three on (−4, 10);
  from 21:00 `party` records (`raid`, `dmg`, the stacks); a loss's spares as `way` at (0, 0); `ways` in the window's record.

## Files
`src/plan/planner/{party,reach,train,decide,supply,consumables,config}.ts`, `src/state/{queue,loopkit,raids,planner}.ts`,
`src/lib/journal.ts`, `src/ui/RoadmapTab.tsx`; `scripts/check-raid-way.mts`, `scenarios/raid-potion.mts` (new), `check-raid`,
`check-party-third`, `harness/fake`, `party-kit`; `docs/arch/planner/{party,money,needs,core}.md`, `docs/arch/{runner,fight,
checks,checks-party,scenarios}.md`, `docs/journal.md`, `.claude/rules/fight.md`, `CLAUDE.md`, `docs/tasks.md`; scratch `D:\Temp\ammo-072`.
