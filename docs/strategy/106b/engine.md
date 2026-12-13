# 106b E — the engine's part, sized, not built

Read on the copy of 12-13 11:03 UTC (`docs/strategy/106b/mkworld.mts`) with the code of `d0beb9b`; the probes asked `decide.ts
decide` and `party.ts partyChoice` on a scratch stage 5 whose `achievements` add blood_of_the_cursed, elementary_book and
life_lover. Nothing here is built.

## What the engine does today with the bosses listed
- **The first kill is taken**: with two more Cultist Cloaks in the bank, First's and Fifth's step is "fighter, at the cap: the
  party's first kill: Rosenblood with Fourth and Fifth (First leads; wins 94% of fights, 76 turns, 171 s a win) … potions a
  win: First 1.0 Fire Res Potion and 1.0 Health Boost Potion" (rule `party`). With the bank as it is (no cloak banked: First
  holds two, Second one) there is no party: Fifth and Fourth have no way into Rosenblood's house (`has_item cultist_cloak`).
- **After it, nothing**: `partyChoice` asks a boss whose kill is done only while each member's rate there is at least its own
  pick's (B.2). `smallestParty` takes the pair First + Fifth (98%; the third's XP is worth nothing to it); a 50's own pick is 2.63 XP a second (`pick.ts pickMonster` at the cap: a 50 gains no XP, the formula does not know it)
  against the party's 531 XP a win over 174 s and its potions at their chain: no step. elementary_book's 30 pages never come.
- **The lich never**: life_lover's shards (1 in 50 a member a win, 1.6–2.1 an hour with a trio, 12–15 h for 24) are a 0-XP fight for
  every member at the party's average of 45–46 (the lich is 30); `partyChoice` drops a party where any member's XP is 0.
- **The potions**: Rosenblood's trios pass only on them (fights.md: none 0–1%; the cheapest a Health Boost a win, 78% with
  Second only). The party's step drinks the bank's stock (less the raid's window) and stops; "no potion is a need" for a boss
  (`party.md`), so nothing brews them. B's roads drink 650 h of potion chain beyond the bank (Second 71, Fourth 279, Third 297).
- **Two workers at once**: `party.third` is one name, so the cheapest roads (one 50 and two workers: B, 72 h of chain for
  Second and Fourth together) are out of reach.

## The parts, sized
| # | part | what changes | files (lines now) | size |
|---|---|---|---|---|
| 1 | **A boss farmed at the cap** for a listed drop and the third's XP | after the first kill, a listed boss stays the party's while a listed drop objective of it is open (elementary_book's pages) or its third is below 50; a capped member's own pick and its XP there count 0; the third stays in (the trio, not the pair, while it gains); a listed drop lifts the 0-XP drop (the lich's shards, as rule `wall` does a fighter's); its place in `ORDER.cap` is Alex's (below) | `party.ts` `partyChoice`, `smallestParty` (1,056); `decide.ts` rule `party` and `ORDER.cap` (1,334); `docs/arch/planner/party.md`, `order.md`; `check-party-step` (89) +3 cases, `check-cap` (272) +1 | medium, ~150 lines |
| 2 | **The farm's potions** a need | the farm's plan's potions brewed ahead as the raid's kit is (`party.ts kitPotions`, `train.ts raidKitParents`): a day's wins of them, the brewer Third (alchemy 50, the only one), their leaves bought where the exchange allows (`market.ts kitBuy`); the raid's window kept first | `party.ts` (1,056), `train.ts` (568); `party.md`, `needs.md`; `check-raid-kit` pattern, +2 cases | small–medium, ~80 lines |
| 3 | **The third in turn** | `party.third` a name or a list: the first listed worker that is on and below 50 (the farm's), all of them for a party of one 50 and two workers | `stage.ts` `thirdOf`, the parse (273); `party.ts` `partyChoice`'s `able`, `raidMembers`; `stage.md`; `check-party-third` (152) +2 | small, ~40 lines |
| 4 | **A worker at 50** | it stays a worker (`roles.ts roleOfCh`: its config role; its lanes, the kitchen, the ore kept) and takes, after its lane's dated work, the capped fighter's kill rules — the kit, the trainings' kills and kills ahead, a spawn's membership (`events.ts`: today "a worker: a fighter at the cap is admitted (the hunter)") —; the no-XP guard has nothing to guard | `decide.ts` the worker's order (1,334); `events.ts` membership (~5); `order.md`; `check-cap` +2 | medium, ~100 lines |
| 5 | **The cloaks** | none for one farm: the fleet's three (First worn and bagged, Second worn) cover one trio once First's spare is in the bank and Second's lent when Second is not the third; the alchemist beside the farm asks three more (malefic cloth, the raid's fabric) | — | none |
| 6 | **The forward model** | none: it plays a party's step (`forward.ts` `partOf`) once `decide` gives it, so 1–3 put the farm in the outlook's road | — | none |

1–3 make the farm D's column (2) plays; 4 is what C counts (the ring's kills shared by five). Together ≈370 lines and their
checks: two medium parts and two small ones, one task.
