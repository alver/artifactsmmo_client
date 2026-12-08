// Task 096 (A): a rune counts in the day's gold. `rune-bought`'s World — Sec (combat 26, iron gear in the bank) has no XP monster
// admitted without a healing rune, the bank holds 100,000 gold — with config.goldDay 8,000, under the rune's 10,000: no rune is
// bought, nothing is spent, and the day's `goldday` record names it, once. On 833fa9e the rune is bought.
// npm run check -- gold-day-rune
import { achievement, scenario } from "../harness/index.mts";

await scenario(
  {
    planner: { on: { Sec: true }, goldDay: 8000 },
    characters: [{ name: "Sec", level: 26, x: 4, y: 1 }],
    bank: { iron_sword: 1, iron_helm: 1, iron_armor: 1, iron_legs_armor: 1, iron_boots: 1, iron_ring: 2, life_amulet: 1 },
    gold: 100_000,
    achievements: [achievement("made_up_ore", 2, ["gathering", "copper_ore", 400])],
    limits: { actions: 3000, minutes: 90 },
  },
  async (t) => {
    await t.run({ minutes: 40 });
    t.eq([t.calls("npc/buy", "Sec").length, t.journal("spend").length, t.world.gold], [0, 0, 100_000], "no rune bought, nothing spent");
    const r = t.journal("goldday");
    t.ok(r.length === 1 && /Sec: a healing rune \(10,000 gold\) — the day's gold: 0 of 8,000 spent/.test(String(r[0].first)), `one \`goldday\` record names the rune: ${JSON.stringify(r)}`);
    t.ok(t.journal("step").length >= 1, "Sec works on");
  },
);
