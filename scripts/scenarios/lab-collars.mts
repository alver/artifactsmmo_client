// Task 093 (A): the hellhound's collars for the Cultist Cloak, on the fake. First, Third and Fifth as on 12-07 13:25 UTC
// (scripts/fixtures/world-2026-12-07-1325.json: their levels and worn sets, the bank's pieces and materials; Third at gearcrafting 40),
// the bank's potions out, 400 nettle leaves and 200 algae in; one achievement, a Cultist Cloak crafted (no stage achievements: every
// one is listed; its bill held but for 4 Hellhound Collars, 1 in 6 at the hellhound). Nobody wins the hellhound with what the fleet
// holds; Fifth does with Minor Health Potions (its brewed plan; no spawn's stock holds them on this World): the stock is asked and
// Third brews it (2 nettle and an alga for 2), Fifth — the hunter, the one whose plan pays the fewest
// potion and win seconds — kills 24 hellhounds with it worn (the fake's fights: simulate(), a collar every 6th), First none; the 4th
// collar banked, the stock is no longer asked (the next decision's World.stocks has none: the leftover released), and Third crafts the
// cloak (its lanes at the stage's numbers: gearcrafting 40, fishing 50 — the objective's craft is its next work).
// npm run check -- lab-collars
import { readFileSync } from "node:fs";
import { achievement, scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";
import { worldOf } from "../../src/state/planner";
import type { Character } from "../../src/types/api";
import type { World } from "../../src/plan/planner/types";

const fx = (JSON.parse(readFileSync("scripts/fixtures/world-2026-12-07-1325.json", "utf8")) as { world: World }).world;
const NAMES = ["First", "Third", "Fifth"];
const POTION = "minor_health_potion", COLLAR = "hellhound_collar";
// the fake adds the worn gear's effects to a character's fields: its stats are left to the fake (the naked base and the gear)
const STATS = /^(max_hp|hp|haste|critical_strike|wisdom|prospecting|initiative|speed|inventory_max_items|attack_\w+|dmg(_\w+)?|res_\w+)$/;
const characters = fx.characters.filter((c) => NAMES.includes(c.name)).map((c) => ({ ...Object.fromEntries(Object.entries(c).filter(([k]) => !STATS.test(k))), ...(c.name === "Third" ? { gearcrafting_level: 40, gearcrafting_xp: 0, fishing_level: 50, fishing_xp: 0 } : {}), x: 4, y: 1, cooldown: 0, cooldown_expiration: new Date(0).toISOString() }) as Partial<Character> & { name: string });
const utility = new Set((JSON.parse(readFileSync("public/data/items.json", "utf8")) as { code: string; type: string }[]).filter((x) => x.type === "utility").map((x) => x.code));
const bank: Record<string, number> = { ...Object.fromEntries(fx.bank.filter((b) => b.quantity >= 1 && !utility.has(b.code)).map((b) => [b.code, Math.floor(b.quantity)])), nettle_leaf: 400, algae: 200 };

await scenario(
  {
    planner: { on: { First: true, Third: true, Fifth: true } },
    characters,
    gold: fx.bankGold,
    achievements: [achievement("lab_cloak", 5, ["crafting", "cultist_cloak", 1])],
    setup: () => setStageText(JSON.stringify({ stages: [{ name: "5", fighters: 50, pieces: ["cultist_cloak"], crafts: { gearcrafting: 40 }, gathering: { fishing: 50 } }] })),
    bank,
    limits: { actions: 12000, minutes: 900 },
  },
  async (t) => {
    let released: World["stocks"] | null = null, stockAt = NaN;
    await t.run({ until: () => {
      const s = worldOf(Date.now()).stocks;
      if (s?.[POTION] && Number.isNaN(stockAt)) stockAt = Date.now();
      if (t.bank(COLLAR) >= 4 && released === null && !s?.[POTION]) released = s;
      return t.bank("cultist_cloak") >= 1;
    } });
    const brews = t.calls("crafting", "Third").filter((c) => (c.body as { code: string }).code === POTION && c.code === 200);
    const hell = (who: string): number => t.journal("end").filter((r) => r.who === who && String(r.key).includes("hellhound")).reduce((n, r) => n + Number((r.fight as { wins?: number } | undefined)?.wins ?? 0), 0); // its kills: a lost fight is no kill (task 142)
    const worn = t.calls("equip", "Fifth").filter((c) => c.code === 200 && JSON.stringify(c.body).includes(POTION));
    t.ok(!Number.isNaN(stockAt), "the stock asked (World.stocks names Minor Health Potion for the hellhound)");
    t.ok(brews.length >= 1, `Third brews the stock: ${brews.length} brews`);
    t.eq(hell("Fifth"), 24, "Fifth, the hunter, kills 24 hellhounds");
    t.ok(worn.length >= 1, `with the Minor Health Potions worn (${worn.length} equips)`);
    t.eq(hell("First"), 0, "First none: one hunter a drop");
    t.ok(released !== null, `the 4 collars banked: the stock no longer asked — the leftover released (${JSON.stringify(released)})`);
    t.ok(t.calls("crafting", "Third").some((c) => c.code === 200 && (c.body as { code: string }).code === "cultist_cloak") && t.bank("cultist_cloak") === 1, "Third crafts the cloak at gearcrafting 40, banked");
  },
);
