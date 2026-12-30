// Task 140 (C): the Sun's kit short of Enhanced Health Splash, the wood banked, the Magic Apparition down — on the fake. The five as on the
// 00:00 snapshot of 12-28 (scripts/fixtures/world-2026-12-28-0000.json: their levels, gear and the bank; the stat fields left to the fake's
// gear), on the bank, the planner on for all; stage 5 as it was (the Sun and the Fairy listed) with task 138's line `make.enchanter_pants` 2
// and its four capes banked; no Magic Sap banked. The God of the Sun opens two hours after the start; with no window on record its kit is 33
// fights (568 splash for 160 held), more than the 1,748 wood makes. A woodcutter crafts the sap from the wood (none bought) and leaves the
// planks' 96 (110 sap of 15), the planks are made of them, the brewer brews the splash, and the Sun's party takes it at the pull: its
// members withdraw it from the bank and fight from the opening.
// Red on 968c438: no sap is made (the kit asks the market for it) and the splash is not brewed.  npm run check -- sap-from-wood
import { readFileSync } from "node:fs";
import { scenario } from "../harness/index.mts";
import { setStageText } from "../../src/state/stage";
import type { Character } from "../../src/types/api";
import type { World } from "../../src/plan/planner/types";

const fx = (JSON.parse(readFileSync("scripts/fixtures/world-2026-12-28-0000.json", "utf8")) as { world: World }).world;
const SAP = "magic_sap", EHS = "enhanced_health_splash_potion", PANTS = "enchanter_pants", NAMES = fx.characters.map((c) => c.name);
const STATS = /^(max_hp|hp|haste|critical_strike|wisdom|prospecting|initiative|speed|inventory_max_items|attack_\w+|dmg(_\w+)?|res_\w+)$/;
const characters = fx.characters.map((c) => ({ ...Object.fromEntries(Object.entries(c).filter(([k]) => !STATS.test(k) && k !== "inventory" && k !== "cooldown_expiration")), x: 4, y: 1, layer: "overworld", cooldown: 0 }) as unknown as Partial<Character> & { name: string });
const bank: Record<string, number> = { ...Object.fromEntries(fx.bank.filter((b) => b.quantity >= 1 && b.code !== SAP).map((b) => [b.code, Math.floor(b.quantity)])), full_moon_vampire_cape: 4 };
// task 142: one party at the Sun, as when this was written — the members' three slots (their guides banked by their first resets) let the
// split field two, whose kits keep every worker brewing past the planks
const stages = fx.stages!.map((x, i) => (i === 4 ? { ...x, make: { [PANTS]: { count: 2 } }, party: { ...x.party!, raidParties: 1 } } : x));
const made = (t: { calls: (a?: string, w?: string) => { who: string; code: unknown; body: unknown }[] }, code: string) =>
  t.calls("crafting").filter((c) => c.code === 200 && (c.body as { code: string }).code === code).map((c) => ({ who: c.who, n: Number((c.body as { quantity?: number }).quantity ?? 1) }));

await scenario(
  {
    planner: { ...fx.config, on: Object.fromEntries(NAMES.map((n) => [n, true])) },
    // task 142: at 00:33 Fourth's task reset withdraws its set; Third's reset banks the Earth Shield and the Life Crystal, the next
    // tick's solve takes them and the Dreadful Shield goes back: a reset reads the bank of the moment (docs/arch/gear.md)
    bounces: true,
    characters,
    gold: fx.bankGold,
    bank,
    achievements: fx.achievements,
    raid: { code: "god_of_the_sun", monster: "sonnengott", opensIn: 120, hours: 1, total: 2_000_000 },
    setup: () => setStageText(JSON.stringify({ stages, potions: fx.potions })),
    limits: { actions: 20000, minutes: 200 },
  },
  async (t) => {
    const n = (xs: { n: number }[]) => xs.reduce((s, x) => s + x.n, 0);
    const take = (): Record<string, number> => Object.fromEntries(NAMES.map((n) => [n, (t.q(n).items.find((it) => it.kind === "fight" && !!(it as { party?: unknown }).party) as { take?: Record<string, number> } | undefined)?.take?.[EHS] ?? 0]));
    await t.run({ until: () => Object.values(take()).some((q) => q > 0) && n(made(t, "magical_plank")) >= 16, minutes: 130 });
    await t.run({ until: () => t.calls("fight").some((c) => c.code === 200 && !!(c.body as { participants?: string[] })?.participants?.length), minutes: 25 });
    const sap = made(t, SAP), brew = made(t, EHS), took = t.calls("bank/withdraw/item").flatMap((c) => (c.body as { code: string; quantity: number }[]).filter((x) => x.code === EHS).map((x) => `${c.who} ${x.quantity}`));
    console.log(`sap ${JSON.stringify(sap)} | brew ${JSON.stringify(brew)} | take ${JSON.stringify(take())} | bank sap ${t.bank(SAP)} ehs ${t.bank(EHS)} wood ${t.bank("magic_wood")}`);
    t.ok(n(sap) >= 1 && sap.every((x) => x.who === "Second" || x.who === "Fourth"), `the sap crafted by a woodcutter: ${JSON.stringify(sap)}`);
    t.eq([n(sap), n(made(t, "magical_plank"))], [110, 16], "110 sap, the planks' 96 wood kept: 16 planks made of it");
    t.ok(brew.length > 0 && brew.every((x) => x.who === "Third"), `the splash brewed by Third: ${JSON.stringify(brew)}`);
    t.eq(t.calls("grandexchange/buy").filter((c) => c.code === 200 && (c.body as { code?: string }).code === SAP).length, 0, "no sap bought");
    t.ok(took.length > 0 && t.calls("fight").some((c) => c.code === 200 && !!(c.body as { participants?: string[] })?.participants?.length), `the Sun's party withdraws the splash (${took.join(", ")}) and fights`);
  },
);
