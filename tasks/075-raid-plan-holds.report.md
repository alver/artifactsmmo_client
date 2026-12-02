# 075 — The raid's plan holds: report

## Summary
- From `7f38fc9` (073). **A, B built; C left (a boss's plan: another path). Restart needed: yes.** No game request. **The copy**
  (`D:\Temp\ammo-075\live.db`): newest `log` 15:20:41 UTC, 28,104 gold, Greater Health ×8, one aura rune, no Enchanted Potion.
- **The flips came from the starts** (`diag.txt`): the held search's 8 starts all begin at 0%; a start's kit pass climbs to
  70–87% or stays near 0%, and which ones climb moves with the bank. Noise added at the floor: the starts' answers were compared
  on different seeds (75.0% against 74.3% at the 75% floor; 2,000 rolls: 76.7% / 70.6%). Now one stream at WIN_N. **073's "rings
  banked" row was its probe's:** the slots emptied, the rings' 140 HP and 24% damage left in Fourth's stats (counted twice).
- **A** (`party.ts raidParty`): the held search's 8 ends, the kit plan worn from what is held (`holds`: own copies, then the
  bank less the others' reservations; else the held search's piece; a potion off) and the kept plan, crossed from each
  source's best (a member's whole set, then slot by slot, a potion off too, 4 passes); the answer is the best state the
  gate's fight-seeded roll admits; `"runes"` only where none passes. The why: "wins 98% of fights (kept since 14:00Z)".
- **B**: `raidPlans` in the planner's storage (`state/planner.ts raidKeepCheck`, the 5-minute tick; `party.ts raidKeep`); it
  stays unless something is 3% (`RAID_KEEP`) more damage a second or the gate refuses it; one that can no longer be worn is dropped, one raw
  line. **Also** the way back by Enchanted Potion priced at its chain (`codeSec`, one a member a loss): decision 1.
- **The table** (`table-*.txt`; Greater Health ×8 and ×60 alike, p is a fight's): 073's held search → 075, row 1's plan kept:

  | bank | one aura rune | two aura runes |
  |---|---|---|
  | as it stands | 21.3% (runes' plan, waits) → **94.5%**, 10,822 (crossed) | 75.0% → **97.5%**, 11,207 (crossed) |
  | Fourth's rings banked | 21.3% (073's probe 0%) → 94.5%, kept | 75.0% (073's probe 75.3%) → 97.5%, kept |
  | four boosts ×180 | 87.0% → 94.5%, kept (alone: the same) | 82.8% → 97.5%, kept (alone: 97.8%, other sets) |
  | 13 Enchanted Potions | 21.3% → 94.5%, kept | 76.0% → 97.5%, kept (potion free: 84.8%) |
  No cell under its best candidate; two runes ≥ 95% on every row, on the same sets.
- **Seconds** (`time.txt`, raidChoice cold, window open): 073 0.9–1.0 s (+1.2 s for its runes' plan); 075 3.2–3.6 s; the same
  content again 0.04 s, a potion's count changed 0.11 s (the rolls kept by content). Bounded by 3 starts × 4 passes.
- **Proof 3** (zero-call service, `logs-v1`…`v4`): today and with the second rune, the fighters' whys are the XP pick, with no
  "the raid … waits" (073: "1 Healing Aura Rune, 1 Burn Rune: 55,000 gold"). Open, 13 potions, 60 Greater Health: **95%
  (crossed), 10,822, 17.2 fights an hour** — First axe, healing rune, boost + splash (takes 60 + 60, 4 potions of the way); Fifth
  gold sword, aura rune, Greater Health + boost (60 + 60, 4); Fourth axe, no rune, splash (60, 4). Two runes: **98%, 11,207**.
- **Checks:** `check-raid-hold` (new; fixture `world-2026-12-02-1519.json`): red 5 of 5 on `7f38fc9` (`red.txt`: "waits 1
  Healing Aura Rune", "waits 2 …", `partyWants` 50,000 gold), green 5; `check-raid` case 7's why re-pinned. **Gate:**
  typecheck clean; **180 checks: 180 ok, 0 failed — 414.7 s**; no page change; `check-docs` green.

## Decisions for Alex
1. **The Enchanted Potion is priced in the raid's way back** (its chain, ~27,600 s, as a boss's keys). Free, with 13 banked the plan
   was 84.8%, about 2.6 losses an hour at 3 potions each: the 10 spares last about 1.5 h of the window. Keep it?
2. **Kept from the first tick after the restart** through Thursday, a level up included (re-rolled): drop it on a level up instead?
3. **Emptying a slot can help** (threat): Fifth without boots, 99.3% at 6.18/s against 97.5% at 4.83/s. Not searched,
   because the runner wears only the slots listed. Search for a slot left empty?

## How Alex verifies
- `npm run check -- check-raid-hold`. After the restart: no "the raid (Pixie: …) waits" in the fighters' why; the raw "the
  party's runes wanted — the stage lists 2 Healing Aura Rune, 1 held …" stays. Thursday 20:45: "the raid's pull", the why
  "wins 97% of fights (kept since HH:MMZ)" (or "(crossed)"); a dropped plan: "the raid's plan (…) is dropped: … gone".

## Files
`src/plan/planner/{party,decide,types}.ts`, `src/state/planner.ts`; `scripts/check-raid-hold.mts`, `scripts/fixtures/world-2026-12-02-1519.json`
(new), `scripts/check-raid.mts`; `docs/arch/planner/{party,core}.md`, `docs/arch/checks-party.md`, `docs/tasks.md`; scratch `D:\Temp\ammo-075`.
