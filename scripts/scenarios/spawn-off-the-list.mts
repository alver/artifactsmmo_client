// Task 135 (A): a spawn counts for a row off the list, on the fake. Fifth and Third (the brewer) as on the snapshot of 12-27 (scripts/fixtures/
// world-2026-12-27-0000.json: its level, the bank and the others' worn pieces, one Altar Totem banked — with none nobody of ours is
// admitted to the Red Dragon),
// a stage with `spawns: ["draconic_harvest"]` (draconic_harvest on no `achievements`: Red Dragon Scale 0 of 100) and `alone.red_dragon`
// Fire Res and Greater Health. One Small Becomes Great of an hour: Fifth goes, fights the Red Dragon until its trip ends, and goes back
// to the step it left; the fake's achievements count the scales its wins drop (every tenth: the fake's yield), the trip's end reads them,
// and the row's count moves. Before and after, no step of Fifth's is the row's or a Baby Red Dragon's kill. On 4db0723: "nobody needs
// it", no trip. npm run check -- spawn-off-the-list
import { readFileSync } from "node:fs";
import { achievement, fieldEvent, scenario } from "../harness/index.mts";
import { T0 } from "../harness/clock.mts";
import { setStageText } from "../../src/state/stage";
import { planner, worldOf } from "../../src/state/planner";
import type { Character } from "../../src/types/api";
import type { Step, World } from "../../src/plan/planner/types";

const fx = (JSON.parse(readFileSync("scripts/fixtures/world-2026-12-27-0000.json", "utf8")) as { world: World }).world;
const RD = "small_becomes_great", ROW = "draconic_harvest", MIN = 60_000;
// the fake adds the worn gear's effects to a character's fields: its stats are left to the fake (the naked base and the gear)
const STATS = /^(max_hp|hp|haste|critical_strike|wisdom|prospecting|initiative|speed|inventory_max_items|attack_\w+|dmg(_\w+)?|res_\w+)$/;
// Third, the brewer, on: a brewed potion has its chain's price (with none every winning set is infinitely dear)
const characters = fx.characters.filter((c) => ["Third", "Fifth"].includes(c.name)).map((c) => ({ ...Object.fromEntries(Object.entries(c).filter(([k]) => !STATS.test(k) && k !== "inventory" && k !== "cooldown_expiration")), x: 4, y: 1, layer: "overworld", gold: 0, cooldown: 0 }) as unknown as Partial<Character> & { name: string });
// the bank as it was, the pieces the others wore (Fifth's set at the Red Dragon takes some: the fleet's gear) and one Altar Totem
const bank: Record<string, number> = { ...Object.fromEntries(fx.bank.filter((b) => b.quantity >= 1).map((b) => [b.code, Math.floor(b.quantity)])), altar_totem: 1 };
for (const c of fx.characters.filter((x) => !["Third", "Fifth"].includes(x.name))) for (const [k, v] of Object.entries(c)) if (/^(weapon|rune|shield|helmet|body_armor|leg_armor|boots|ring1|ring2|amulet|artifact[123])_slot$/.test(k) && typeof v === "string" && v) bank[v] = (bank[v] ?? 0) + 1;
const stage = { stages: [{ name: "5", fighters: 50, achievements: [], spawns: [ROW], alone: { red_dragon: ["fire_res_potion", "greater_health_potion"] } }], potions: fx.potions };
const row = (scales: number) => achievement(ROW, 4, ["combat_drop", "dragon_bone", 250, 35], ["combat_drop", "baby_red_dragon_scale", 100, 73], ["combat_drop", "red_dragon_scale", 100, scales]);

await scenario(
  {
    planner: { on: { Third: true, Fifth: true } },
    characters,
    gold: fx.bankGold,
    achievements: [row(0)],
    setup: () => setStageText(JSON.stringify(stage)),
    bank,
    limits: { actions: 6000, minutes: 120 },
  },
  async (t) => {
    let from = Infinity;
    const wins = (): number => t.calls("fight", "Fifth").filter((c) => c.note === "win" && c.t >= from).length;
    // the fake's achievements: the scales Fifth's wins at the spawn drop (the fake's yield: every tenth)
    Object.defineProperty(t.world, "achievements", { configurable: true, get: () => [row(Math.floor(wins() / 10))], set: () => {} });
    const trip = () => t.q("Fifth").items.filter((it) => it.id.startsWith("pl:int:event:"));
    const steps: Step[] = [];
    const seen = (): void => { const s = planner.value.current.Fifth?.step; if (s && steps.at(-1)?.key !== s.key) steps.push(s); };
    await t.run({ minutes: 3 });
    seen();
    const before = planner.value.current.Fifth?.step;
    const a = Date.now() - T0;
    from = a;
    t.world.events.push(fieldEvent(RD, { type: "monster", code: "red_dragon" }, 6, 4, a / MIN, 60));
    await t.run({ until: () => trip().some((it) => it.kind === "fight") || Date.now() - T0 > a + 8 * MIN });
    t.ok(trip().some((it) => it.kind === "fight"), `Fifth on the trip: ${trip().map((it) => it.kind).join(", ")}`);
    const line = String(t.journal("event").at(-1)?.line ?? "");
    t.ok(/for draconic_harvest \(spawns\)/.test(line) && /members: Fifth/.test(line), `the line names the row: ${line.slice(0, 260)}`);
    await t.run({ until: () => { seen(); return Date.now() - T0 > a + 62 * MIN && !trip().length; } });
    await t.run({ minutes: 3 });
    seen();
    t.ok(wins() >= 10, `Fifth won ${wins()} Red Dragon fights in the spawn`);
    const head = t.q("Fifth").items[0]?.id ?? "";
    t.ok(!!before && (head.startsWith(`pl:${before.key}:`) || planner.value.current.Fifth?.step.target === before.target), `Fifth back on its step: ${before?.key} → ${head || "(empty)"}`);
    const prog = worldOf(Date.now()).achievements.find((x) => x.code === ROW)?.objectives[2].progress ?? 0;
    t.ok(prog >= 1, `the row's count moves: Red Dragon Scale ${prog} of 100 (the read after the trip)`);
    const leak = steps.filter((s) => `${s.target} ${s.parent ?? ""}`.includes(`ach:${ROW}:`) || (s.work.kind === "kill" && s.work.monster === "baby_red_dragon"));
    t.eq(leak.map((s) => s.key), [], `no step of the row's nor a Baby Red Dragon's kill (steps: ${steps.map((s) => s.target).join(", ")})`);
  },
);
