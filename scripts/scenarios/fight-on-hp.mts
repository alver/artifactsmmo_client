// Task 090 (A): a fight is fought on the HP in hand. Three fighters at a Bandit Camp, every fight forced to a win with a fixed loss:
//   Ann — 1,005 HP (First's at the camp), a set that wins the lizard at 100% down to 500 HP, losing 93 HP a fight, 50 Cooked Bass
//         (300 HP) in its take: it fights on, eats one bass each time the deficit reaches 300 and never rests;
//   Bea — the same with no food: it rests only when the next fight is not admitted on its HP (its chance there more than a point
//         under its chance at full HP, or under the floor), the rest of the time it fights on;
//   Cid — 640 HP, a set at 79.7% (under 90%): every fight is entered at full HP, as before — a rest after each one.
// Each step's last fight leaves the character as it is (no heal after it). A party's fight is runParty's (party-step, party-loss).
// On db3d030 (089) every fight but the last is followed by a rest (Ann's bass too big for a 93 HP deficit), so Ann and Bea fail.
import { fieldEvent, scenario } from "../harness/index.mts";
import { currentFighter } from "../../src/sim/stats";
import { simulate } from "../../src/sim/combat";
import { winRate } from "../../src/sim/monte";
import { monster } from "../../src/catalog";
import type { Character } from "../../src/types/api";

const camp = fieldEvent("bandit_camp", { type: "monster", code: "bandit_lizard" }, 4, 5, -1, 300);
const strong = { level: 50, x: 4, y: 5, max_hp: 1005, attack_fire: 150, res_fire: 30, res_water: 30, critical_strike: 5 };
const N = 150, M = 30, LOST = 93, BASS = 300;

await scenario(
  {
    characters: [
      { name: "Ann", ...strong, bag: { cooked_bass: 50 } },
      { name: "Bea", ...strong },
      { name: "Cid", level: 50, x: 4, y: 5, max_hp: 640, attack_fire: 140, critical_strike: 5 },
    ],
    events: [camp],
    limits: { actions: 3000, minutes: 240 },
  },
  async (t) => {
    t.world.forceFight("Ann", ...Array.from({ length: N }, () => ({ result: "win" as const, hpLost: LOST })));
    t.world.forceFight("Bea", ...Array.from({ length: M }, () => ({ result: "win" as const, hpLost: LOST })));
    t.world.forceFight("Cid", ...Array.from({ length: 5 }, () => ({ result: "win" as const, hpLost: 30 })));
    t.queue("Ann", [{ kind: "fight", monster: "bandit_lizard", times: N, done: 0, take: { cooked_bass: 50 } }]);
    t.queue("Bea", [{ kind: "fight", monster: "bandit_lizard", times: M, done: 0, food: false }]);
    t.queue("Cid", [{ kind: "fight", monster: "bandit_lizard", times: 5, done: 0, food: false }]);
    await t.run();
    const seq = (who: string): string[] => t.calls().filter((c) => c.who === who).map((c) => c.note ?? c.action);

    // Ann: the deficit eaten a bass at a time once it covers one (the use before the fight that would find it at 300 or more)
    const want: string[] = [];
    for (let i = 0, d = 0; i < N; i++) { if (d >= BASS) { want.push("use"); d -= Math.floor(d / BASS) * BASS; } want.push("win"); d += LOST; }
    const a = seq("Ann");
    t.eq(a.filter((x) => x === "rest").length, 0, `Ann never rests in ${N} fights (${Math.round((N * LOST) / 1005 * 10) / 10} × its HP lost)`);
    t.eq(a, want, `Ann: four fights, a bass, three or four fights, a bass … (${want.filter((x) => x === "use").length} bass in ${N} fights), no heal after the last`);
    t.eq(t.inv("Ann", "cooked_bass"), 50 - want.filter((x) => x === "use").length, "Ann ate one unit a use");

    // Bea: the run of fights between two rests is the HP its chance holds at — p at the HP in hand within a point of p at full and
    // at the floor (0.75), the same rolled win rate the gate reads
    const m = monster("bandit_lizard")!, ch = t.world.chars.get("Bea")! as unknown as Character;
    const p = (hp: number): number => { const f = hp < 1005 ? { ...currentFighter(ch), hp } : currentFighter(ch), ev = simulate(f, m); return ev.win && !ev.timedOut ? winRate(f, m) : 0; };
    let K = 0;
    while (K < M && p(1005 - K * LOST) >= 0.75 && p(1005) - p(1005 - K * LOST) <= 0.01) K++;
    const b = seq("Bea"), wantB: string[] = [];
    for (let i = 0; i < M; i++) { if (i > 0 && i % K === 0) wantB.push("rest"); wantB.push("win"); }
    t.ok(K >= 3 && K < M, `Bea's chance holds for ${K} fights from full HP (${1005 - (K - 1) * LOST} HP the last of them at ${p(1005 - (K - 1) * LOST).toFixed(3)}; ${1005 - K * LOST} HP: ${p(1005 - K * LOST).toFixed(3)})`);
    t.eq(b, wantB, `Bea rests only when the next fight is not admitted on its HP: ${b.filter((x) => x === "rest").length} rests in ${M} fights`);

    // Cid: planned at 79.7% — entered at full HP, as before
    t.ok(p.length > 0 && (() => { const c = t.world.chars.get("Cid")! as unknown as Character, f = currentFighter(c); const q = winRate(f, m); return q < 0.9 && q >= 0.75; })(), "Cid's set wins under 90% and at the floor");
    t.eq(seq("Cid"), ["win", "rest", "win", "rest", "win", "rest", "win", "rest", "win"], "Cid rests after every fight but the last");
  },
);
