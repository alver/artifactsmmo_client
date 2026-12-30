# 143 — A party's three artifact slots: its members by the lone fight's rule, the plan the same whatever is worn

**142 freed the two wisdom slots in a lone job and left a party's members on the pin "as worn" (`reach.ts wornPinned(…,
party)`, `wears.ts kitOf(…, party)`, `decide.ts wornAs` without the World). But 142's solo resets bank the Novice
Guide and the Lost World Map, so what a party's search fixes now depends on what its members happen to wear when it is
planned: three free slots after a gather, two after a fight whose solve picked the guide, one before a hero's first
reset. The party, its sets, its kit and its potions move with it, on a path no check holds — at the raids, where the Sun
sets the season's end, and at the Empress's farm, which starts with the totems. This task gives a party's member the
lone fight's rule and holds it with checks. A cap: four hours — A and B with their checks first, then C, D, E; past the
cap, land what holds and say what is left. An engine change: a restart (Alex's), by 19:00 UTC of 01-01 (the Sun);
never 20:30–22:30 UTC.**

Read first: `tasks/142-the-three-artifact-slots.report.md` (A "A party", E.2, "What was left", round 2's answers),
`docs/arch/gear.md` ("Artifacts, the bag, the rune"), `docs/arch/planner/party.md`, `docs/arch/fight.md`,
`.claude/rules/fight.md`; the reports of 132 (two parties at a raid), 133 (the Empress's farm), 134 (a member free at
the pull), 139 (a raid's window whole) and 140; `logs/journal/2026-12-30.jsonl` (the Sun of 12-30).

## Why
- **142's E.2** (the 12-30 World, five totems banked; the engine's own "held" search): the Empress's trio First +
  Second + Fifth 70.0%, 274 s a win, about 49 splash potions a win on one slot — 94.0%, 198 s, about 8.5 on three.
  The Sun's First + Fifth + Fourth 94.3% at 19,058 damage a won fight — 99.3% at 22,117.
- **The Sun of 12-30** (live, 140): one party of two workers. Third + Fourth: 90%, 11,160 damage a won fight, 6 fights,
  Fourth 30.8 Enhanced Health Splash and 12.6 Health Splash a fight (222 and 91 taken). Fifth + Second waited: "the
  kit: 0 Enhanced Health Splash Potion held, a fight drinks 26". First was in neither party; the event line of 19:02
  UTC has it under the raid's window ("Greater Health Potion: 205 held, the raid's next window keeps 276; Health Boost
  Potion: 45 held, … keeps 64"). The split and the kit are what the potions allow, and a stronger set drinks fewer.
- **What may happen without this task**: a raid planned while Second wears the guide (two slots) and pulled after its
  gather (three); a farm's kit brewed for one plan and asked by another. Nothing holds either case today.

## Where this starts
The top of `origin/rework` (142's landing, `b60e59b`, plus the chat's notes) — name it.

## The change
- **A. One rule.** A party's member — the party's search, the farm, a raid's splits and kits, an event's boss — is
  unpinned where `wisdomAsked` says its combat XP is not asked, as its lone fight is: the search fixes no wisdom
  artifact there, `wornAs` has the World, the kit names the three slots, and the member's reset at a party step has
  `unpin` and wears the party set's artifacts (the guide only where the party's solve picked it). The planner and
  the executor judge the same set at the same floor (CLAUDE.md).
- **B. The plan does not move with what is worn.** Two Worlds that differ only in a member's worn artifacts (the
  guide and the map; the guide; a doll and a pearl) give the same party, sets, kit and take.
- **C. Who gets which while one is short.** The star and the totem as 142's C. The one Life Crystal: say which member
  of a raid's party it serves best (p, damage a won fight); give it there if that is a small rule, else say.
- **D. The checks whose premises move** (the raids' splits and kits, the parties', the farm's, the keys') are repaired
  by their case's point; each is named in the report with the move it stands for.
- **E. Say, change nothing** (the 12-30 World, five totems banked; one table each, before → after):
  1. each raid's split, p, damage a won fight, fights a window and the potions a fight by member; the Sun's kit for a
     window of 11 and of 14 fights (Enhanced Health Splash, Health Splash, Greater Health, Health Boost, Fire Res) and
     the Magic Sap a win of each split the search weighed;
  2. the Empress's trio: p, seconds and potions a win, and the kit for the 24 pages;
  3. why the Sun of 12-30 fielded Third + Fourth and left First out: one paragraph from the journal and the World
     (a cap of 30 minutes).

## Rules
- **No request to the game.** The logs, journals and `logs/world/` are read from the live folder, never written.
  `stage.json` is read, not edited. No whole-road run. `decide()` stays pure on the World.
- A raid's loop (139) makes no call more and waits no second more than today; 134's "free at the pull" holds.
- A hunt for a cause has a cap of 30 minutes: past it, say what was read and repair by the rule.

## Proof
1. Checks, red on the start (the 12-30 fixture with five `altar_totem` banked):
   - B: the Sun's plan and the Empress's are identical with a member in the guide and the map, in the guide alone, and
     in a doll and a pearl;
   - the Sun's First + Fifth + Fourth and the Empress's trio reach E.2's three-slot column on the pieces held;
   - a member's reset at a raid's pull wears the plan's three artifacts in one pass (one unequip, one equip a changed
     slot), and the gate's verdict on the worn set is the plan's;
   - a member under its cap (a fighter at 49) keeps the pinned two in a party, as today.
2. A scenario on the fake: a capped hero goes lone fight → a raid's window → gather. Artifacts change only at the
   resets, no trip is added, nobody stands, and the raid's first fight is fought at the opening.
3. `s9-decisions --compare` against the start: every row that moves is said, with why.
4. The gate; the reference follows: `docs/arch/gear.md`, `docs/arch/planner/party.md`, `docs/arch/fight.md`;
   `check-docs` green.

## The report
`tasks/143-a-partys-three-slots.report.md`, its row in `docs/tasks.md`: A to D — the rule, what a member wore before
and after at the Sun and at the Empress, the checks moved; E's tables and its paragraph; what was left; whether a
restart is needed.
