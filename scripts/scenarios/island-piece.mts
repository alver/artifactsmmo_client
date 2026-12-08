// Task 094 (A): a worker behind a paid way decides as at its bank, on the fake. Wil (woodcutting 50, gearcrafting 40, a 30-item
// bag, no role) starts at the city's bank with two works open: 90 Palm Wood on Sandwhisper Isle (1,000 gold each way) and a Mithril
// Shield (the made-up achievement that scores far above the wood), whose bill the bank holds but for its Hellhound Hair (no
// hellhound Wil wins). It sails in and gathers a bag: the step ends at the palms, the bag full, the way back's 1,000 in its pocket;
// while it gathers the hair comes into the bank (a fighter's deposit). Its next decision, taken at the palms, is the one it takes
// at its bank — the shield: its reset sails home once, banks the wood, and the shield is crafted. Two fares in all: the way in (the
// bag's step) and the way back (the reset's), no third.
// On 819d3f9 the craft is no candidate from the isle (no free route to a workshop): Wil gathers the next bags (a fare each way a
// bag) and the shield waits for the wood's end. npm run check -- island-piece
import { readFileSync } from "node:fs";
import { achievement, scenario } from "../harness/index.mts";
import { bankItems } from "../../src/state/store";

const PIECE = "mithril_shield", HAIR = "hellhound_hair";
const piece = (JSON.parse(readFileSync("public/data/items.json", "utf8")) as { code: string; craft?: { items: { code: string; quantity: number }[] } }[]).find((x) => x.code === PIECE)!;
const bank = Object.fromEntries(piece.craft!.items.filter((g) => g.code !== HAIR).map((g) => [g.code, g.quantity]));

await scenario(
  {
    planner: { on: { Wil: true } },
    characters: [{ name: "Wil", level: 30, woodcutting_level: 50, gearcrafting_level: 40, x: 4, y: 1, inventory_max_items: 30, gold: 0 }],
    gold: 50_000,
    bank,
    achievements: [achievement("isle_wood", 1, ["gathering", "palm_wood", 90]), achievement("the_shield", 500, ["crafting", PIECE, 1])],
    limits: { actions: 600, minutes: 360 },
  },
  async (t) => {
    t.world.yields.set("palm_tree", [{ code: "palm_wood", quantity: 1 }]);
    const ends = (): Record<string, unknown>[] => t.journal("end").filter((r) => r.who === "Wil");
    await t.run({ until: () => t.calls("transition", "Wil").length >= 1 });
    // on the isle, the bag still filling: a fighter's deposit — the hair comes into the bank (the bank's echo)
    const n = piece.craft!.items.find((g) => g.code === HAIR)!.quantity;
    t.world.bank.set(HAIR, n);
    bankItems.value = [...bankItems.value, { code: HAIR, quantity: n }];
    const made = (): boolean => t.calls("crafting", "Wil").some((c) => c.code === 200 && (c.body as { code: string }).code === PIECE);
    await t.run({ until: () => (made() && ends().length >= 2) || ends().length >= 3 });
    const first = ends()[0] as { key: string; m?: { wd?: Record<string, number>; gout?: number; n?: Record<string, number> } };
    t.ok(first.key.startsWith("ach:isle_wood:0@Wil"), `the first step is the island's bag: ${first.key}`);
    t.eq([first.m?.wd?.gold, first.m?.gout, first.m?.n?.transition], [2000, 1000, 1], "it ends at the palms: the fares withdrawn, the way in paid, the way back's 1,000 in its pocket");
    const steps = t.journal("step").filter((r) => r.who === "Wil").map((r) => String(r.target));
    t.eq(steps.slice(0, 2), ["ach:isle_wood:0", "ach:the_shield:0"], "its next step, decided at the palms, is the shield");
    t.ok(made(), "the shield crafted");
    t.ok(t.bank("palm_wood") >= 20, `the bag's wood banked by the reset: ${t.bank("palm_wood")}`);
    const fares = (key: string): unknown[] => t.journal("spend").filter((r) => r.what === "fare" && String(r.for).startsWith(`pl:${key}@Wil#1`)).map((r) => [r.q, r.via]);
    t.eq([fares("ach:isle_wood:0"), fares("ach:the_shield:0")], [[[1000, "overworld:2,16"]], [[1000, "overworld:-2,21"]]], "the fares: the way in by the bag's step, the way back alone by the piece's");
    t.ok(!t.q("Wil").items.some((it) => it.error), "nothing paused");
  },
);
