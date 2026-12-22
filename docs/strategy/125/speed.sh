# Task 125 (F.3): the roads' speed settings of task 123 (the same on both sides): WIN_N 80, SEARCH_N 32, RAID_SEARCH_N 32, no rune bought in the model
T=$1
sed -i 's/^export const WIN_N = 400;/export const WIN_N = 80;/; s/^export const SEARCH_N = 64;/export const SEARCH_N = 32;/' $T/src/sim/monte.ts
sed -i 's/^const RAID_SEARCH_N = 160;/const RAID_SEARCH_N = 32;/' $T/src/plan/planner/party.ts
sed -i 's/^    const pr = partyRune(w);/    const pr = undefined as ReturnType<typeof partyRune>;/' $T/src/plan/planner/forward.ts
grep -c "WIN_N = 80\|SEARCH_N = 32" $T/src/sim/monte.ts; grep -c "RAID_SEARCH_N = 32" $T/src/plan/planner/party.ts; grep -c "undefined as ReturnType<typeof partyRune>" $T/src/plan/planner/forward.ts
