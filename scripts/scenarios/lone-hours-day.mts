// Task 115: the cook's lone hours, a day on the fake. First (combat 40, the fighter) eats Cooked Salmon from the bank, so Third's
// Salmon is asked (the food the fighters eat); Third (combat 36, fishing 50 at the stage's number, cooking 50) stands at home, no
// raw in the bank, a weapon for it there; the stage's `lone` { Third: 4 }. Third's lone steps (rule `lone`, "…; its Salmon asked
// (…); … of 4 h today (the stage's lone)") run 4 h of the UTC day (± a kill), each cut to what is left; then its fallback fishes,
// "…; its lone hours are spent (4 of 4 h today)". The service restarts in the second of them (about 2 h run): the second boot reads the count back
// from the journal (state/income.ts, hydrated as src/server/main.ts does at boot) and from the running step's kept seconds — the
// harness keeps the journal and the stage in the first process's memory, so the second boot is handed the journal's files and reads
// the stage again, as the service finds both on disk. Each lone step plans at most what its why says is left. On 9a055ef Third fishes
// from the start.
// npm run check -- lone-hours-day
import { scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";
import { hydrateIncome } from "../../src/state/income";
import { planner, worldOf } from "../../src/state/planner";

const STAGE = { stages: [{ name: "5", fighters: 50, gathering: { fishing: 50 }, achievements: ["secure_the_island"], lone: { Third: 4 } }] };
type Rec = { k: string; run: string; who?: string; key?: string; rule?: string; why?: string; ran?: number; h?: number; t: string };
interface Carry { files: [string, string][]; recs: Rec[]; ran: number }
const H4 = 4 * 3600;

await scenario(
  {
    planner: { on: { First: true, Third: true } },
    characters: [
      { name: "First", level: 40, x: 4, y: 1, weapon_slot: "mithril_sword", shield_slot: "mithril_shield", helmet_slot: "jester_hat", body_armor_slot: "cultist_cloak", leg_armor_slot: "mithril_platelegs", boots_slot: "cultist_boots", ring1_slot: "mithril_ring", ring2_slot: "mithril_ring", bag_slot: "satchel" },
      { name: "Third", level: 36, fishing_level: 50, cooking_level: 50, x: 4, y: 1, helmet_slot: "wolf_ears", body_armor_slot: "piggy_armor", boots_slot: "old_boots", ring1_slot: "forest_ring", ring2_slot: "forest_ring", amulet_slot: "wisdom_amulet", bag_slot: "satchel" },
    ],
    setup: () => setStageText(JSON.stringify(STAGE)),
    bank: { cooked_salmon: 3000, gold_fishing_rod: 1, elderwood_staff: 1, dreadful_shield: 1, obsidian_helmet: 1, bandit_armor: 1, royal_skeleton_pants: 1, gold_boots: 1, emerald_ring: 1, royal_skeleton_ring: 1, greater_dreadful_amulet: 1 },
    limits: { actions: 6000, minutes: 600 },
    bounces: true,
  },
  async (t) => {
    const say = (c: boolean, m: string): void => { console.log(`  ${c ? "✓" : "✗"} ${m}`); t.ok(c, m); };
    const recs = (): Rec[] => t.journal() as Rec[];
    const loneKeys = (rs: Rec[]): Set<string> => new Set(rs.filter((r) => r.k === "step" && r.who === "Third" && r.rule === "lone").map((r) => r.key!));
    const ended = (rs: Rec[]): number => { const ks = loneKeys(rs); return rs.filter((r) => r.k === "end" && r.who === "Third" && ks.has(r.key!)).reduce((s, r) => s + (r.ran ?? 0), 0); };
    const running = (): number => { const r = planner.value.current.Third; return r && !r.over && r.step.reason?.rule === "lone" ? r.run : 0; };
    if (t.boot === 1) {
      await t.run({ until: () => ended(recs()) > 0 && running() > 300, minutes: 400 }); // a lone step ended, the next one running
      const first = recs().find((r) => r.k === "step" && r.who === "Third");
      say(first?.rule === "lone" && /^worker, its free hours: combat 36 → 50: .+; its Salmon asked \([\d,]+ banked\); .*0 of 4 h today \(the stage's lone\)/.test(String(first.why)), `Third's first step: [${first?.rule}] ${String(first?.why).slice(0, 220)}`);
      const ran = worldOf(Date.now()).lone?.sec.Third ?? 0;
      say(Math.abs(ran - (ended(recs()) + running())) < 5, `the World's count before the restart: ${(ran / 3600).toFixed(2)} h (ended ${(ended(recs()) / 3600).toFixed(2)} h, running ${Math.round(running())} s)`);
      return t.restart({ files: [...t.files().files], recs: recs(), ran } satisfies Carry);
    }
    const c = t.carried as Carry;
    // the stage and the first boot's journal, as the service finds them on disk at its boot (state/stage.ts; main.ts hydrateIncome)
    setStageText(JSON.stringify(STAGE));
    const files = t.files().files;
    for (const [p, s] of c.files) files.set(p, s + (files.get(p) ?? ""));
    hydrateIncome();
    const after = worldOf(Date.now()).lone?.sec.Third ?? 0;
    say(Math.abs(after - c.ran) < 60, `the count survives the restart: ${(c.ran / 3600).toFixed(2)} h → ${(after / 3600).toFixed(2)} h`);
    const run1 = new Set(c.recs.map((r) => r.run)), mine = (): Rec[] => recs().filter((r) => !run1.has(r.run));
    const spent = (): Rec | undefined => mine().find((r) => r.k === "step" && r.who === "Third" && r.rule === "fallback" && /its lone hours are spent/.test(String(r.why)));
    await t.run({ until: () => !!spent() && mine().filter((r) => r.k === "end" && r.who === "Third" && r.key === spent()!.key).length > 0, minutes: 400 });
    const all = [...c.recs, ...mine()], total = ended(all);
    const steps = all.filter((r) => r.k === "step" && r.who === "Third"), lone = steps.filter((r) => r.rule === "lone");
    const kills = t.calls("fight", "Third").filter((x) => x.code === 200).length, perKill = total / Math.max(1, kills);
    say(Math.abs(total - H4) <= Math.max(perKill, 120), `Third's lone steps ran ${(total / 3600).toFixed(3)} h in ${lone.length} steps (${kills} fights, ${Math.round(perKill)} s a fight): 4 h ± a kill`);
    const last = lone[lone.length - 1];
    say(lone.length >= 2 && /; [\d.]+ of 4 h today \(the stage's lone\)/.test(String(last?.why)), `its last lone step: ${String(last?.why).slice(0, 80)} … ${String(last?.why).match(/[\d.]+ of 4 h today \(the stage's lone\)/)?.[0]}`);
    say(/^worker: fallback .*Salmon at fishing 50, \d+ now; its lone hours are spent \(4 of 4 h today\)/.test(String(spent()!.why)), `then the fallback: ${String(spent()!.why).slice(0, 160)}`);
    // never a chunk past it: each lone step's planned hours within what was left when it was decided
    const left = lone.map((r) => ({ h: r.h ?? Infinity, left: 4 - Number(String(r.why).match(/([\d.]+) of 4 h today/)?.[1] ?? NaN) }));
    say(left.every((x) => x.h <= x.left + 0.051), `each lone step within what was left: ${left.map((x) => `${x.h.toFixed(2)} of ${x.left.toFixed(2)} h`).join(", ")}`);
    const fished = t.calls("gathering", "Third").filter((x) => x.code === 200).length;
    say(fished > 0, `the rest of its free hours fish: ${fished} gathers`);
  },
);
